/**
 * The chat screen: the connection, how the position report went, the user's
 * room with when it began and its members, live or away and the reader's own
 * marked, the reader's own nickname with a control to ask for another, the
 * conversation's messages with how each of the user's own is going, a line
 * among them where a merge joined it to another, and a box to write one.
 *
 * A nickname is the server's text, shown as an identifier, never wording of
 * the app's own; a message shows its sender's nickname as it is now while the
 * sender is in the room (`memberList.ts`).
 *
 * It is function only, the plainest screen that shows those.
 */

import { useMemo, useRef, useState, type ComponentRef } from "react";
import { FlatList, ScrollView, StyleSheet, View } from "react-native";
import {
  MAX_TEXT_TRANSPORT_LENGTH,
  type RoomState,
} from "@proximity/shared/protocol";
import { AppButton } from "../components/AppButton";
import { AppText } from "../components/AppText";
import { AppTextField } from "../components/AppTextField";
import { CussFilterBar } from "../components/CussFilterBar";
import { PollsSheet } from "../components/PollsSheet";
import { FixedScreenFrame } from "../components/ScreenFrame";
import {
  memberChips,
  readerNickname,
  senderNickname,
  type SeenNicknames,
} from "../lib/memberList";
import type { LogEntry, MergeMarker } from "../lib/messageLog";
import { resultTone } from "../lib/nicknameChoice";
import { canPressSend, chooseSend } from "../lib/sendChoice";
import { isConnectionStopped } from "../lib/socketClient";
import { useAnotherNickname } from "../hooks/useAnotherNickname";
import { useCussFilter, type CussFilter } from "../hooks/useCussFilter";
import { useSeenNicknames } from "../hooks/useSeenNicknames";
import { connectionWords, useConnection } from "../hooks/useConnection";
import { useOpenDebug } from "../hooks/useOpenDebug";
import {
  usePositionKeeper,
  type ReportStatus,
} from "../hooks/usePositionKeeper";
import { useRoomMessages } from "../hooks/useRoomMessages";
import { useRoomPolls } from "../hooks/useRoomPolls";
import { useRoomState } from "../hooks/useRoomState";
import {
  borderWidth,
  colors,
  maxMemberListHeight,
  radius,
  space,
} from "../theme/tokens";
import { say } from "../wording";

/** What the screen says about the last report, or `null` when it went well. */
function reportWords(status: ReportStatus): string | null {
  switch (status.kind) {
    case "reported":
      return null;
    case "starting":
      return say("report.starting");
    case "permissionRefused":
      return say("report.permissionRefused");
    case "unavailable":
      return say("report.unavailable");
    case "notDelivered":
      return say("report.notDelivered");
    case "refused":
      return say("report.refused");
    case "notConfigured":
      return say("report.notConfigured");
    case "stopped":
      // The connection's own line says why nothing can be sent.
      return null;
  }
}

/** Whether a report is on its way, or can still go, so that a room state may come. */
function isRoomStateComing(status: ReportStatus): boolean {
  return (
    status.kind === "starting" ||
    status.kind === "reported" ||
    status.kind === "notDelivered"
  );
}

/** The reader's own nickname, which their chip may be scrolled out of view from. */
function ReaderName({ nickname }: { readonly nickname: string | null }) {
  return nickname === null ? null : (
    <AppText testID="reader-nickname">{say("chat.you", { nickname })}</AppText>
  );
}

/** The control that asks for another nickname, and the result to show in this stay. */
function AnotherNickname({
  canAsk,
  ask,
  result,
}: ReturnType<typeof useAnotherNickname>) {
  return (
    <View style={styles.another}>
      <AppButton
        label={say("chat.another")}
        onPress={ask}
        isDisabled={!canAsk}
        testID="another-nickname"
      />
      {result === null ? null : (
        <AppText
          variant={resultTone(result) === "warning" ? "warning" : "danger"}
          testID="another-result"
        >
          {say(`chat.another.${result}`)}
        </AppText>
      )}
    </View>
  );
}

function RoomHeader({
  roomState,
  noStateText,
  another,
}: {
  readonly roomState: RoomState | null;
  /** What to say before any room state has come. */
  readonly noStateText: string;
  readonly another: ReturnType<typeof useAnotherNickname>;
}) {
  if (roomState === null) {
    return <AppText testID="room-summary">{noStateText}</AppText>;
  }
  const { room, you, reachM } = roomState;
  if (room === null) {
    return <AppText testID="room-summary">{say("chat.noRoom")}</AppText>;
  }
  return (
    <View style={styles.room}>
      <AppText testID="room-summary">
        {say("chat.room", {
          beganAtMs: room.beganAtMs,
          memberCount: room.members.length,
          reachM,
        })}
      </AppText>
      <ReaderName nickname={readerNickname(room, you)} />
      <AnotherNickname {...another} />
      <ScrollView style={styles.members} testID="room-members">
        <View style={styles.memberRow}>
          {memberChips(room, you).map((chip) => (
            <View
              key={chip.memberKey}
              style={[styles.member, chip.isReader && styles.readerMember]}
              testID={chip.isReader ? "reader-member" : undefined}
            >
              <AppText variant={chip.isAway ? "caption" : "body"}>
                {say("chat.member", chip)}
              </AppText>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

/** A line that marks a merge, among the messages. */
function MarkerLine({ marker }: { readonly marker: MergeMarker }) {
  return (
    <View style={styles.marker} testID="merge-marker">
      <AppText variant="caption">
        {marker.code === "roomJoined"
          ? say("chat.merge.roomJoined", { count: marker.count })
          : say(
              marker.isRenamed
                ? "chat.merge.joinedOlderRenamed"
                : "chat.merge.joinedOlder",
            )}
      </AppText>
    </View>
  );
}

function Entry({
  entry,
  seen,
  hide,
}: {
  readonly entry: Exclude<LogEntry, { kind: "marker" }>;
  readonly hide: CussFilter["hide"];
  /** The last nickname seen for each member of the reader's conversation. */
  readonly seen: SeenNicknames;
}) {
  const text = entry.kind === "delivered" ? entry.message.text : entry.text;
  const shown = useMemo(() => hide(text), [hide, text]);
  if (entry.kind === "delivered") {
    const { message, isOwn } = entry;
    return (
      <View style={[styles.message, isOwn && styles.ownMessage]}>
        <AppText variant="caption">
          {say("chat.from", {
            nickname: senderNickname(message, seen),
            sentAtMs: message.sentAtMs,
            isOwn,
          })}
        </AppText>
        <AppText isSelectable>{shown}</AppText>
      </View>
    );
  }
  return (
    <View style={[styles.message, styles.ownMessage]}>
      <AppText isSelectable>{shown}</AppText>
      {entry.kind === "pending" ? (
        <AppText variant="caption">{say("chat.pending")}</AppText>
      ) : null}
      {entry.kind === "sent" ? (
        <AppText variant="caption">{say("chat.sent")}</AppText>
      ) : null}
      {entry.kind === "notDelivered" ? (
        <AppText variant="warning">{say("chat.notDelivered")}</AppText>
      ) : null}
      {entry.kind === "refused" ? (
        <AppText variant="danger">{say(`chat.refused.${entry.code}`)}</AppText>
      ) : null}
    </View>
  );
}

function entryKey(entry: LogEntry): string {
  switch (entry.kind) {
    case "delivered":
      return entry.message.id;
    case "marker":
      return entry.key;
    default:
      return entry.token;
  }
}

/** The chat screen. */
export function ChatScreen() {
  const connection = useConnection();
  const { roomState, replies } = useRoomState();
  const polls = useRoomPolls(roomState);
  const reportStatus = usePositionKeeper(replies);
  const roomId = roomState?.room?.id ?? null;
  const { entries, send } = useRoomMessages(roomState);
  const another = useAnotherNickname(roomId);
  const seen = useSeenNicknames(roomState);
  const cussFilter = useCussFilter();
  const openDebug = useOpenDebug();
  const [draft, setDraft] = useState("");
  const list = useRef<ComponentRef<typeof FlatList<LogEntry>>>(null);
  const status = connectionWords(connection);
  const reportText = reportWords(reportStatus);
  const isStopped =
    connection !== null && isConnectionStopped(connection.state);
  const canSend = canPressSend(
    chooseSend({
      text: draft,
      roomId,
      connectionState: connection?.state ?? null,
    }),
  );
  const noStateText =
    !isStopped && isRoomStateComing(reportStatus)
      ? say("chat.waiting")
      : say("chat.unknownRoom");
  const scrollToNewest = () => {
    list.current?.scrollToEnd({ animated: false });
  };

  const submit = () => {
    if (canSend) {
      send(draft);
      setDraft("");
    }
  };

  return (
    <FixedScreenFrame title={say("chat.title")}>
      <View style={styles.statusRow}>
        <View style={styles.statusText}>
          <AppText variant={status.variant} testID="connection-state">
            {status.text}
          </AppText>
          {reportText === null ? null : (
            <AppText variant="caption" testID="report-status">
              {reportText}
            </AppText>
          )}
        </View>
        <AppButton
          label={say("chat.debug")}
          onPress={openDebug}
          testID="debug-link"
        />
      </View>
      <RoomHeader
        roomState={roomState}
        noStateText={noStateText}
        another={another}
      />
      <PollsSheet
        polls={polls}
        roomId={roomId}
        seen={seen}
        hide={cussFilter.hide}
      />
      <CussFilterBar choice={cussFilter.choice} toggle={cussFilter.toggle} />
      <FlatList
        style={styles.messages}
        data={entries}
        keyExtractor={entryKey}
        renderItem={({ item }) =>
          item.kind === "marker" ? (
            <MarkerLine marker={item.marker} />
          ) : (
            <Entry entry={item} seen={seen} hide={cussFilter.hide} />
          )
        }
        extraData={seen}
        ListEmptyComponent={
          roomId === null ? undefined : (
            <AppText variant="caption">{say("chat.noMessages")}</AppText>
          )
        }
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={scrollToNewest}
        onLayout={scrollToNewest}
        ref={list}
        testID="messages"
      />
      <View style={styles.composer}>
        <View style={styles.composerField}>
          <AppTextField
            label={say("chat.composer")}
            value={draft}
            onChangeText={setDraft}
            isMultiline
            maxLength={MAX_TEXT_TRANSPORT_LENGTH}
            autoCapitalize="sentences"
            isAutoCorrected
            testID="composer"
          />
        </View>
        <AppButton
          label={say("chat.send")}
          onPress={submit}
          isDisabled={!canSend}
          testID="send-button"
        />
      </View>
    </FixedScreenFrame>
  );
}

const styles = StyleSheet.create({
  statusRow: { flexDirection: "row", alignItems: "flex-start", gap: space.md },
  statusText: { flex: 1, gap: space.xs },
  room: { gap: space.xs },
  another: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    flexWrap: "wrap",
  },
  members: { maxHeight: maxMemberListHeight, flexGrow: 0 },
  memberRow: { flexDirection: "row", flexWrap: "wrap", gap: space.xs },
  member: {
    paddingHorizontal: space.sm,
    paddingVertical: space.xs,
    borderRadius: radius.sm,
    borderWidth: borderWidth.thin,
    borderColor: colors.background,
    backgroundColor: colors.background,
  },
  // A mark no nickname can make: the reader's own chip is outlined.
  readerMember: { borderColor: colors.primary },
  messages: { flex: 1 },
  message: {
    gap: space.xs,
    padding: space.sm,
    marginBottom: space.sm,
    borderRadius: radius.md,
    borderWidth: borderWidth.thin,
    borderColor: colors.border,
  },
  ownMessage: { backgroundColor: colors.background },
  // The same spacing as a message box, so a marker never sits flush against one.
  marker: { paddingHorizontal: space.sm, marginBottom: space.sm },
  composer: { flexDirection: "row", alignItems: "flex-end", gap: space.sm },
  composerField: { flex: 1 },
});
