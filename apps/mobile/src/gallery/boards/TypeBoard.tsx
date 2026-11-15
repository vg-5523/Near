/**
 * The gallery's type board: the fact face at its five weights, large and
 * small, and every type role, in the theme the gallery sets.
 *
 * Its first lines say which face is in force, how loading the font went and
 * the text scale, so a picture of it says what it shows. With the fact face
 * loaded the five weights must differ from each other; with the system face,
 * or after a failed load, every line is in the phone's own face at the same
 * sizes and line heights.
 */

import { Text, View } from "react-native";
import { AppText } from "../../components/AppText";
import { GALLERY_SPACE } from "../../theme/parts/gallery";
import { typeStyle, type Theme } from "../../theme/theme";
import { themedStyles } from "../../theme/themedStyles";
import { useFontStatus, useTheme } from "../../theme/ThemeProvider";
import {
  TYPE,
  type TypeRole,
  type TypeRoleName,
  type TypeWeight,
} from "../../theme/tokens";

/** The weights Lineage draws the fact face at. */
const WEIGHTS: readonly TypeWeight[] = [400, 500, 600, 700, 800];

/** The made-up text each weight is shown with: round and straight letters, and figures. */
const WEIGHT_SAMPLE = "Curious Otter 0123";

/** A role's made-up text: its name, then letters and figures. */
const ROLE_SAMPLE = "Hamburgefonstiv 0123";

const useStyles = themedStyles((theme) => ({
  section: { gap: GALLERY_SPACE.rowGap },
  sample: { color: theme.palette.ink },
  role: { gap: GALLERY_SPACE.frameEdge },
}));

/** A role at another weight, for the weights' lines. */
function atWeight(role: TypeRole, weight: TypeWeight): TypeRole {
  return { ...role, weight };
}

/** Every role's name, in the order the tokens hold them. */
const ROLE_NAMES: readonly TypeRoleName[] = Object.keys(TYPE).filter(
  (key): key is TypeRoleName => Object.hasOwn(TYPE, key),
);

function faceWords(theme: Theme): string {
  return theme.fact === undefined
    ? "Fact face in force: the system face"
    : `Fact face in force: ${theme.fact}`;
}

function Weights({ role }: { readonly role: TypeRole }) {
  const theme = useTheme();
  const styles = useStyles();
  return (
    <View style={styles.section}>
      {WEIGHTS.map((weight) => (
        <Text
          key={weight}
          style={[styles.sample, typeStyle(atWeight(role, weight), theme)]}
          testID={`type-weight-${String(weight)}`}
        >
          {`${String(weight)} ${WEIGHT_SAMPLE}`}
        </Text>
      ))}
    </View>
  );
}

function Role({ name }: { readonly name: TypeRoleName }) {
  const styles = useStyles();
  const role: TypeRole = TYPE[name];
  return (
    <View style={styles.role}>
      <AppText variant="caption">
        {`${name}: ${role.face} ${String(role.size)}/${String(role.line)} ${String(role.weight)}`}
      </AppText>
      <AppText role={name}>{ROLE_SAMPLE}</AppText>
    </View>
  );
}

/** The type board. */
export function TypeBoard() {
  const theme = useTheme();
  const fontStatus = useFontStatus();
  const styles = useStyles();
  return (
    <View style={styles.section}>
      <View style={styles.role}>
        <AppText testID="type-face">{faceWords(theme)}</AppText>
        <AppText variant="caption" testID="type-status">
          {`Font load: ${fontStatus}. Appearance: ${theme.appearance}. Text scale ${String(theme.fontScale)}, factor ${String(theme.textFactor)}.`}
        </AppText>
      </View>
      <AppText variant="caption">Weights at the headline size</AppText>
      <Weights role={TYPE.stateHeadline} />
      <AppText variant="caption">Weights at the key sentence size</AppText>
      <Weights role={TYPE.keySentence} />
      <AppText variant="caption">Every role</AppText>
      {ROLE_NAMES.map((name) => (
        <Role key={name} name={name} />
      ))}
    </View>
  );
}
