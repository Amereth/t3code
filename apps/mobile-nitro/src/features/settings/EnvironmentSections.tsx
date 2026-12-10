import { useAtomValue } from "@effect/atom-react";
import {
  canRemoveRoute,
  type ConnectionRoute,
  connectionRouteAddress,
  connectionRouteId,
  connectionRouteLabelText,
  connectionRoutes,
  isLearned,
} from "@t3tools/client-runtime/connection";
import { errorDisplayMessage } from "@t3tools/client-runtime/errors";
import {
  runAtomCommand,
  squashAtomCommandFailure,
  type AtomCommandResult,
} from "@t3tools/client-runtime/state/runtime";
import { AuthOrchestrationReadScope, type EnvironmentId } from "@t3tools/contracts";
import * as Option from "effect/Option";
import { msg } from "gt-i18n";
import { useRef, useState } from "react";
import { Text, View } from "nitro-ui-renderer";

import { m as mNow, type MessageResolver, useMessages } from "../../i18n/messages.ts";
import { openUrl } from "../../platform/native.ts";
import { environmentCatalog, environmentPresentations } from "../../state/environments.ts";
import { appAtomRegistry } from "../../state/registry.ts";
import { environmentSession, serverEnvironment, useEnvironmentScope } from "../../state/server.ts";
import { GroupedRow, GroupedSection } from "../../ui/Grouped.tsx";
import { Icon } from "../../ui/Icon.tsx";
import { Pressable } from "../../ui/Pressable.tsx";
import { useTheme } from "../../ui/theme.ts";
import { ActionRow, Note, TextBlock } from "./controls.tsx";

function failureText(
  result: AtomCommandResult<unknown, unknown>,
  resolve: MessageResolver,
): string | null {
  if (result._tag === "Success") return null;
  const failure = squashAtomCommandFailure(result);
  return failure instanceof Error
    ? (errorDisplayMessage(failure, resolve) ?? failure.message)
    : resolve(msg("The action could not be completed. Try again."));
}

/** The saved routes in the order the client tries them, reorderable and removable. */
export function RoutesSection(props: { readonly environmentId: EnvironmentId }) {
  const theme = useTheme();
  const m = useMessages();
  const entry = useAtomValue(environmentCatalog.catalogValueAtom).entries.get(props.environmentId);
  const prepared = useAtomValue(
    environmentSession.preparedConnectionValueAtom(props.environmentId),
  );
  const presentation = useAtomValue(environmentPresentations.presentationAtom(props.environmentId));
  const [armed, setArmed] = useState<string | null>(null);
  if (entry === undefined) return null;
  const routes = connectionRoutes(entry);
  const ids = routes.map((route) => connectionRouteId(route.target));
  const connected = presentation?.connection.phase === "connected";
  const activeId =
    connected && Option.isSome(prepared) ? connectionRouteId(prepared.value.target) : null;
  const refused = new Set(presentation?.refusedRouteIds ?? []);

  const move = (from: number, to: number) => {
    if (to < 0 || to >= ids.length) return;
    const next = [...ids];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved!);
    void runAtomCommand(appAtomRegistry, environmentCatalog.reorderRoutes, {
      environmentId: props.environmentId,
      routeIds: next,
    });
  };
  const remove = (route: ConnectionRoute) =>
    void runAtomCommand(appAtomRegistry, environmentCatalog.removeRoute, {
      environmentId: props.environmentId,
      routeId: connectionRouteId(route.target),
    });

  const arrow = (name: string, enabled: boolean, onPress: () => void) => (
    <Pressable onPress={enabled ? onPress : () => undefined} layout={{ padding: 6 }}>
      <Icon name={name} size={15} color={enabled ? theme.primary : theme.tertiary} />
    </Pressable>
  );

  return (
    <GroupedSection
      title={m(msg("Routes"))}
      footer={m(
        msg(
          "Tried in this order. Add a route by pairing this environment again with a link from another network.",
        ),
      )}
    >
      {routes.map((route, index) => {
        const id = ids[index]!;
        const status =
          id === activeId
            ? m(msg("In use"))
            : refused.has(id)
              ? m(msg("Sign-in refused"))
              : undefined;
        const origin = isLearned(route) ? m(msg("found automatically")) : undefined;
        const subtitle = [connectionRouteAddress(route), origin, status]
          .filter(Boolean)
          .join(" · ");
        return (
          <GroupedRow
            key={id}
            title={connectionRouteLabelText(route, m)}
            {...(subtitle === "" ? {} : { subtitle })}
            accessory={
              <View layout={{ flexDirection: "row", alignItems: "center", gap: 2 }}>
                {arrow("chevron.up", index > 0, () => move(index, index - 1))}
                {arrow("chevron.down", index < routes.length - 1, () => move(index, index + 1))}
                {canRemoveRoute(routes, route) ? (
                  <Pressable
                    onPress={() => {
                      if (armed === id) {
                        setArmed(null);
                        remove(route);
                      } else setArmed(id);
                    }}
                    layout={{ padding: 6 }}
                  >
                    {armed === id ? (
                      <Text fontSize={15} color={theme.danger}>
                        {m(msg("Remove"))}
                      </Text>
                    ) : (
                      <Icon name="minus.circle" size={17} color={theme.danger} />
                    )}
                  </Pressable>
                ) : null}
              </View>
            }
          />
        );
      })}
    </GroupedSection>
  );
}

/** The T3 Code version on the environment and the organization that manages it. */
export function ServerVersionSection(props: {
  readonly environmentId: EnvironmentId;
  readonly outdated: boolean;
}) {
  const m = useMessages();
  const config = useAtomValue(serverEnvironment.configValueAtom(props.environmentId));
  const version = config?.environment.serverVersion ?? null;
  const managedPolicy = config?.managedPolicy;
  const supportUrl = managedPolicy?.supportUrl;

  return (
    <GroupedSection title="T3 Code">
      <TextBlock
        title={version === null ? m(msg("Update required")) : m(msg`Version ${{ version }}`)}
        lines={[
          managedPolicy === undefined
            ? undefined
            : m(msg`Managed by ${{ organization: managedPolicy.organization }}.`),
          props.outdated
            ? m(msg`This app needs a newer version of ${{ product: "T3 Code" }} on this machine.`)
            : undefined,
        ]}
      />
      {supportUrl === undefined ? null : (
        <ActionRow
          icon="questionmark.bubble"
          title={m(msg`Get help from ${{ organization: managedPolicy?.organization ?? "" }}`)}
          onPress={() => openUrl(supportUrl)}
        />
      )}
    </GroupedSection>
  );
}

/** Each enabled provider's installed version, with a manual refresh. */
export function ProvidersSection(props: { readonly environmentId: EnvironmentId }) {
  const m = useMessages();
  const config = useAtomValue(serverEnvironment.configValueAtom(props.environmentId));
  const canRead = useEnvironmentScope(props.environmentId, AuthOrchestrationReadScope);
  const [refreshing, setRefreshing] = useState(false);
  const refreshingRef = useRef(false);
  const [error, setError] = useState<string | null>(null);
  if (config === null) return null;
  const runRefresh = async () => {
    if (refreshingRef.current) return;
    refreshingRef.current = true;
    setRefreshing(true);
    setError(null);
    const result = await runAtomCommand(appAtomRegistry, serverEnvironment.refreshProviders, {
      environmentId: props.environmentId,
      input: { refreshModels: true, reloadSecrets: true },
    });
    refreshingRef.current = false;
    setRefreshing(false);
    setError(failureText(result, mNow));
  };
  return (
    <GroupedSection title={m(msg("Providers"))}>
      <ActionRow
        icon="arrow.clockwise"
        title={m(msg("Refresh providers"))}
        busyTitle={m(msg("Refreshing…"))}
        busy={refreshing}
        disabled={!canRead || refreshing}
        onPress={() => void runRefresh()}
      />
      {config.providers
        .filter((provider) => provider.enabled)
        .map((provider) => {
          const name = provider.displayName ?? provider.driver;
          return (
            <TextBlock
              key={provider.instanceId}
              title={name}
              lines={[
                provider.installed
                  ? (provider.version ?? m(msg("Version unknown")))
                  : m(msg("Not installed")),
                provider.compatibilityAdvisory?.message,
                provider.unavailableReason ?? provider.message,
              ]}
            />
          );
        })}
      {error === null ? null : <Note tone="danger">{error}</Note>}
    </GroupedSection>
  );
}
