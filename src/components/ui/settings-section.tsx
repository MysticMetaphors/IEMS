import { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";

/** A titled card that groups related settings rows. */
export function SettingsSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="gap-[8px]">
      <Text accessibilityRole="header" className="font-inter-semibold text-[12px] text-foreground">
        {title}
      </Text>
      <View className="overflow-hidden rounded-[12px] border border-border bg-card">{children}</View>
    </View>
  );
}

type SettingsRowProps = {
  label: string;
  /** Smaller line under the label. */
  description?: string;
  /** Plain text shown on the right. */
  value?: string;
  /** Makes the row a button; `actionLabel` is what it shows on the right. */
  onPress?: () => void;
  actionLabel?: string;
  disabled?: boolean;
  destructive?: boolean;
  /** Draws the divider above the row (leave off for the first row in a section). */
  divider?: boolean;
};

export function SettingsRow({
  label,
  description,
  value,
  onPress,
  actionLabel,
  disabled,
  destructive,
  divider,
}: SettingsRowProps) {
  const content = (
    <>
      <View className="flex-1">
        <Text
          className={`font-inter-bold text-[12px] ${destructive ? "text-red-600" : "text-foreground"}`}
        >
          {label}
        </Text>
        {description ? (
          <Text className="mt-[2px] font-inter text-[10px] font-normal text-muted">{description}</Text>
        ) : null}
      </View>

      {value ? <Text className="font-inter text-[12px] text-muted">{value}</Text> : null}
      {actionLabel ? (
        <Text
          className={`font-inter-semibold text-[12px] ${disabled ? "text-muted" : destructive ? "text-red-600" : "text-foreground"}`}
        >
          {actionLabel}
        </Text>
      ) : null}
    </>
  );

  const className = `flex-row items-center gap-[12px] px-[16px] py-[13px] ${divider ? "border-t border-border" : ""}`;

  if (!onPress) return <View className={className}>{content}</View>;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      className={className}
    >
      {content}
    </Pressable>
  );
}
