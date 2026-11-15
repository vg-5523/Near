/**
 * A phone's screen in the gallery: a box exactly a frame's width and height,
 * on the paper ground, with what it holds cut at its edges, and an edge
 * drawn round it outside that size.
 *
 * Its screen carries `PHONE_TEST_ID`, which the part reader of
 * `readParts.web.ts` measures every drawn part from.
 */

import type { ReactNode } from "react";
import { View } from "react-native";
import { GALLERY_SPACE, type GalleryFrame } from "../theme/parts/gallery";
import { themedStyles } from "../theme/themedStyles";

/** The test id of the phone's screen, the box every part's place is read inside. */
export const PHONE_TEST_ID = "gallery-phone";

/** Props of `PhoneFrame`. */
export interface PhoneFrameProps {
  readonly frame: GalleryFrame;
  readonly children: ReactNode;
}

const useStyles = themedStyles((theme) => ({
  edge: {
    alignSelf: "flex-start",
    borderWidth: GALLERY_SPACE.frameEdge,
    borderColor: theme.palette.rule,
  },
  screen: { overflow: "hidden", backgroundColor: theme.palette.paper },
}));

/** A phone's screen, `frame` in size. */
export function PhoneFrame({ frame, children }: PhoneFrameProps) {
  const styles = useStyles();
  return (
    <View style={styles.edge}>
      <View
        style={[styles.screen, { width: frame.width, height: frame.height }]}
        testID={PHONE_TEST_ID}
      >
        {children}
      </View>
    </View>
  );
}
