/**
 * The chat screen: the connection, how the position report went, the user's
 * room with its members, the room's messages, and a box to write one.
 *
 * It is function only: the plainest screen that shows everything spec 002
 * gives a user. It holds no logic of its own; the hooks hold it.
 */

import { useRef, useState, type ComponentRef } from "react";
import { FlatList, ScrollView, StyleSheet, View } from "react-native";
import { countCodePoints } from "@proximity/shared";
import type { RoomState } from "@proximity/shared/protocol";
import { AppButton } from "../components/AppButton";
import { AppText } from "../components/AppText";
import { AppTextField } from "../components/AppTextField";
import { FixedScreenFrame } from "../components/ScreenFrame";
import type { LogEntry } from "../lib/messageLog";
import { connectionWords, useConnection } from "../hooks/useConnection";
import { useOpenDebug } from "../hooks/useOpenDebug";
import {
  usePositionKeeper,
  type ReportStatus,
} from "../hooks/usePositionKeeper";
import { useRoomMessages } from "../hooks/useRoomMessages";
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
  }
}

function RoomHeader({ roomState }: { readonly roomState: RoomState | null }) {
  if (roomState === null) {
    return <AppText testID="room-summary">{say("chat.waiting")}</AppText>;
  }
  const { room } = roomState;
  if (room === null) {
    return <AppText testID="room-summary">{say("chat.noRoom")}</AppText>;
  }
  return (
    <View style={styles.room}>
      <AppText testID="room-summary">
        {say("chat.room", {
          beganAtMs: room.beganAtMs,
          memberCount: room.members.length,
        })}
      </AppText>
      <ScrollView style={styles.members} testID="room-members">
        <View style={styles.memberRow}>
          {room.members.map((member) => (
            <View key={member.memberKey} style={styles.member}>
              <AppText variant={member.isLive ? "body" : "caption"}>
                {say("chat.member", member)}
              </AppText>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

function Entry({ entry }: { readonly entry: LogEntry }) {
  if (entry.kind === "delivered") {
    const { message, isOwn } = entry;
    return (
      <View style={[styles.message, isOwn && styles.ownMessage]}>
        <AppText variant="caption">
          {say("chat.from", {
            nickname: message.nickname,
            sentAtMs: message.sentAtMs,
            isOwn,
          })}
        </AppText>
        <AppText isSelectable>{message.text}</AppText>
      </View>
    );
  }
  return (
    <View style={[styles.message, styles.ownMessage]}>
      <AppText isSelectable>{entry.text}</AppText>
      {entry.kind === "pending" ? (
        <AppText variant="caption">{say("chat.pending")}</AppText>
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
  return entry.kind === "delivered" ? entry.message.id : entry.token;
}

/** The chat screen. */
export function ChatScreen() {
  const connection = useConnection();
  const { roomState, replies } = useRoomState();
  const reportStatus = usePositionKeeper(replies);
  const roomId = roomState?.room?.id ?? null;
  const { entries, send } = useRoomMessages(roomId);
  const openDebug = useOpenDebug();
  const [draft, setDraft] = useState("");
  const list = useRef<ComponentRef<typeof FlatList<LogEntry>>>(null);
  const status = connectionWords(connection);
  const reportText = reportWords(reportStatus);
  const canSend = roomId !== null && countCodePoints(draft) > 0;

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
      <RoomHeader roomState={roomState} />
      <FlatList
        style={styles.messages}
        data={entries}
        keyExtractor={entryKey}
        renderItem={({ item }) => <Entry entry={item} />}
        ListEmptyComponent={
          roomId === null ? undefined : (
            <AppText variant="caption">{say("chat.noMessages")}</AppText>
          )
        }
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() => {
          list.current?.scrollToEnd({ animated: false });
        }}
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
  members: { maxHeight: maxMemberListHeight, flexGrow: 0 },
  memberRow: { flexDirection: "row", flexWrap: "wrap", gap: space.xs },
  member: {
    paddingHorizontal: space.sm,
    paddingVertical: space.xs,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
  },
  messages: { flex: 1 },
  message: {
    gap: space.xs,
    padding: space.sm,
    marginBottom: space.sm,
    borderRadius: radius.md,
    borderWidth: borderWidth.thin,
    borderColor: colors.border,
  },
  ownMessage: { backgroundColor: colors.surface },
  composer: { flexDirection: "row", alignItems: "flex-end", gap: space.sm },
  composerField: { flex: 1 },
});
