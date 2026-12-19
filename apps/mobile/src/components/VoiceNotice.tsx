/** What the member is told about voice memos, over the composer, until they close it or record again. */

import { View } from "react-native";
import type { RoomPageActions } from "../lib/roomPage";
import type { VoiceNotice as Notice } from "../lib/voiceRecorder";
import { VOICE_NOTICE } from "../theme/parts/voice";
import { themedStyles } from "../theme/themedStyles";
import { say } from "../wording";
import { AppButton } from "./AppButton";
import { AppText } from "./AppText";

/** Props of `VoiceNotice`. */
export interface VoiceNoticeProps {
  readonly notice: Notice;
  readonly actions: RoomPageActions;
}

const useStyles = themedStyles((theme) => ({
  notice: {
    flexDirection: "row",
    alignItems: "center",
    gap: VOICE_NOTICE.gap,
    paddingHorizontal: VOICE_NOTICE.padX,
    paddingVertical: VOICE_NOTICE.padY,
    backgroundColor: theme.palette.raised,
  },
  words: { flex: 1 },
}));

/** The notice. */
export function VoiceNotice({ notice, actions }: VoiceNoticeProps) {
  const styles = useStyles();
  return (
    <View
      style={styles.notice}
      accessibilityLiveRegion="polite"
      testID="voice-notice"
    >
      <View style={styles.words}>
        <AppText>
          {notice.code === "limit"
            ? say("voice.notice.limit", notice)
            : say(`voice.notice.${notice.code}`)}
        </AppText>
      </View>
      <AppButton
        kind="secondary"
        label={say("sheet.close")}
        onPress={actions.closeVoiceNotice}
        testID="voice-notice-close"
      />
    </View>
  );
}
