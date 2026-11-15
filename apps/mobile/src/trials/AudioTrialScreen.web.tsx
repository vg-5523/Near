/**
 * The recording trial's stand-in in the web build (DIAG(audio-trial)):
 * recording is tried on a phone, in Expo Go.
 *
 * A phone's browser opens the web build over plain http at a LAN address, which
 * is not a secure page, and a browser gives the microphone only to a secure
 * page. So the web build does not load the audio library and does not record.
 * Its words stay in this file, since only a development bundle draws it.
 */

import { AppButton } from "../components/AppButton";
import { AppText } from "../components/AppText";
import { ScreenFrame } from "../components/ScreenFrame";
import { useGoBack } from "../hooks/useGoBack";

/** The recording trial's screen. */
export function AudioTrialScreen() {
  const goBack = useGoBack();
  return (
    <ScreenFrame title="Recording trial">
      <AppButton label="Back" onPress={goBack} />
      <AppText>
        Recording is tried on a phone, in Expo Go. This web build does not
        record.
      </AppText>
    </ScreenFrame>
  );
}
