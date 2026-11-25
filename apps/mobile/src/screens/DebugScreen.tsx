/**
 * The debug screen: which worktree, slot and branch this bundle was served for,
 * which server it talks to and what that server says it is, who this user is,
 * the controls for the made-up position, and the record of device readings
 * (DIAG(android-position)). In a browser it also shows this page's session
 * (DIAG(web-session)) and what the browser reported for the keyboard
 * (DIAG(web-keyboard)). In a development bundle it also opens the gallery
 * and the recording trial (DIAG(audio-trial)).
 *
 * It is what proves a result on a device came from the right app and server
 * (`docs/PARALLEL.md`).
 */

import { Platform, StyleSheet, View } from "react-native";
import { AppButton } from "../components/AppButton";
import { AppText } from "../components/AppText";
import { AppTextField } from "../components/AppTextField";
// DIAG(web-keyboard)
import { KeyboardTraceCard } from "../components/KeyboardTraceCard";
// DIAG(android-position)
import { PositionDiagnosticsCard } from "../components/PositionDiagnosticsCard";
import { ScreenFrame } from "../components/ScreenFrame";
// DIAG(web-session)
import { SessionTraceCard } from "../components/SessionTraceCard";
import { useAppServices } from "../hooks/appServices";
import { connectionWords, useConnection } from "../hooks/useConnection";
import { useMadeUpPosition } from "../hooks/useMadeUpPosition";
// DIAG(audio-trial)
import { useOpenAudioTrial } from "../hooks/useOpenAudioTrial";
import { useSavedPositionEditor } from "../hooks/useSavedPositionEditor";
import { useGoBack } from "../hooks/useGoBack";
import { useOpenGallery } from "../hooks/useOpenGallery";
import { useOpenPlainPage } from "../hooks/useOpenPlainPage";
import { useWhoami, type WhoamiState } from "../hooks/useWhoami";
import { space } from "../theme/tokens";
import { say } from "../wording";

function Row({ label, value }: { label: string; value: string | null }) {
  return (
    <View style={styles.row}>
      <AppText variant="caption">{label}</AppText>
      <AppText isSelectable>{value ?? say("debug.none")}</AppText>
    </View>
  );
}

function whoamiWords(state: WhoamiState): string {
  switch (state.kind) {
    case "loading":
      return say("debug.whoamiLoading");
    case "failed":
      return say("debug.whoamiFailed");
    case "notConfigured":
      return say("connection.notConfigured");
    case "answered":
      return say("debug.whoamiAnswer", state.whoami);
  }
}

function Section({ title }: { title: string }) {
  return <AppText variant="title">{title}</AppText>;
}

/** The way to the recording trial, whose route draws only in a development bundle (DIAG(audio-trial)). */
function RecordingTrialRow() {
  const openAudioTrial = useOpenAudioTrial();
  return (
    <AppButton
      label={say("debug.recordingTrial")}
      onPress={openAudioTrial}
      testID="debug-recording-trial"
    />
  );
}

/** The way to the gallery, in a development bundle only, as the gallery's route draws it only there. */
function GalleryRow() {
  const openGallery = useOpenGallery();
  return __DEV__ ? (
    <AppButton
      label={say("debug.gallery")}
      kind="secondary"
      onPress={openGallery}
      testID="debug-gallery"
    />
  ) : null;
}

/** The way to the plain chat screen, kept as a fallback beside the room page. */
function PlainPageRow() {
  const openPlainPage = useOpenPlainPage();
  return (
    <AppButton
      label={say("debug.plainPage")}
      kind="secondary"
      onPress={openPlainPage}
      testID="debug-plain-page"
    />
  );
}

/**
 * The diagnostic records: in a browser this page's session (DIAG(web-session))
 * and the keyboard's measures (DIAG(web-keyboard)), then the device's
 * position readings (DIAG(android-position)).
 */
function DiagnosticCards() {
  return (
    <>
      {/* DIAG(web-session) */}
      {Platform.OS === "web" ? <SessionTraceCard /> : null}
      {/* DIAG(web-keyboard) */}
      {Platform.OS === "web" ? <KeyboardTraceCard /> : null}
      {/* DIAG(android-position) */}
      <PositionDiagnosticsCard />
    </>
  );
}

/** The debug screen. */
export function DebugScreen() {
  const { config, identity, addressParams } = useAppServices();
  const connection = useConnection();
  const whoami = useWhoami();
  const madeUp = useMadeUpPosition();
  const editor = useSavedPositionEditor();
  const goBack = useGoBack();
  const server = config.server;

  return (
    <ScreenFrame title={say("debug.title")}>
      <AppButton label={say("debug.back")} onPress={goBack} />
      {/* DIAG(audio-trial) */}
      {__DEV__ ? <RecordingTrialRow /> : null}
      <GalleryRow />
      <PlainPageRow />

      <Section title={say("debug.section.bundle")} />
      <Row label={say("debug.worktree")} value={config.dev.worktree} />
      <Row label={say("debug.slot")} value={config.dev.slot} />
      <Row label={say("debug.branch")} value={config.dev.branch} />

      <Section title={say("debug.section.server")} />
      <Row
        label={say("debug.serverAddress")}
        value={
          server.isConfigured
            ? server.url
            : say(`notConfigured.${server.reason}`)
        }
      />
      <Row
        label={say("debug.addressSource")}
        value={
          server.isConfigured
            ? say(
                server.source === "bundle host"
                  ? "source.bundleHost"
                  : "source.EXPO_PUBLIC_SERVER_URL",
              )
            : null
        }
      />
      <Row
        label={say("debug.hostProperty")}
        value={server.bundleHost?.property ?? null}
      />
      <Row
        label={say("debug.hostRaw")}
        value={server.bundleHost?.raw ?? null}
      />
      <Row
        label={say("debug.connection")}
        value={connectionWords(connection).text}
      />
      <Row
        label={say("debug.lastWelcome")}
        value={
          connection?.lastWelcome == null
            ? null
            : say("debug.welcomeAt", connection.lastWelcome)
        }
      />
      <Row label={say("debug.whoami")} value={whoamiWords(whoami)} />

      <Section title={say("debug.section.user")} />
      <Row label={say("debug.userId")} value={identity.userId} />
      <Row
        label={say("debug.userIdSource")}
        value={say(`source.${identity.source}`)}
      />

      <Section title={say("debug.section.position")} />
      <Row
        label={say("debug.positionSource")}
        value={say("debug.positionInUse", { madeUp })}
      />
      <Row
        label={say("debug.addressParams")}
        value={say("debug.addressParamsValue", addressParams)}
      />
      <Row
        label={say("debug.addressIgnored")}
        value={
          addressParams.ignored.length === 0
            ? null
            : say("debug.ignoredValue", addressParams)
        }
      />
      <Row
        label={say("debug.savedPosition")}
        value={
          editor.saved === null ? null : say("debug.savedValue", editor.saved)
        }
      />
      <AppTextField
        label={say("debug.lat")}
        value={editor.lat}
        onChangeText={editor.setLat}
        keyboardType="numbers-and-punctuation"
        testID="debug-lat"
      />
      <AppTextField
        label={say("debug.lng")}
        value={editor.lng}
        onChangeText={editor.setLng}
        keyboardType="numbers-and-punctuation"
        testID="debug-lng"
      />
      <AppTextField
        label={say("debug.accuracy")}
        value={editor.accuracy}
        onChangeText={editor.setAccuracy}
        keyboardType="numbers-and-punctuation"
        testID="debug-accuracy"
      />
      <AppText variant="caption">
        {say("debug.accuracyHint", {
          maxPositionErrorM: config.maxPositionErrorM,
        })}
      </AppText>
      {editor.notice === "invalid" ? (
        <AppText variant="danger">{say("debug.invalidPosition")}</AppText>
      ) : null}
      {editor.notice === "invalidAccuracy" ? (
        <AppText variant="danger">{say("debug.invalidAccuracy")}</AppText>
      ) : null}
      {editor.notice === "clearFailed" ? (
        <AppText variant="warning">{say("debug.clearFailed")}</AppText>
      ) : null}
      {editor.notice === "saveFailed" ? (
        <AppText variant="warning">{say("debug.saveFailed")}</AppText>
      ) : null}
      <AppButton
        label={say("debug.save")}
        onPress={editor.save}
        testID="debug-save"
      />
      <AppButton
        label={say("debug.clear")}
        onPress={editor.clear}
        isDisabled={editor.saved === null}
        testID="debug-clear"
      />

      {/* DIAG(android-position), DIAG(web-session), DIAG(web-keyboard) */}
      <DiagnosticCards />
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  row: { gap: space.xs },
});
