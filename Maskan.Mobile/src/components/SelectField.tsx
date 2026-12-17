import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, radius } from '../theme';
import { IconName } from '../icons';

export interface SelectOption {
  value: string;
  label: string;
  subtitle?: string;
}

interface Props {
  label?: string;
  value?: string;
  placeholder?: string;
  icon?: IconName;
  options: SelectOption[];
  onSelect: (value: string) => void;
  allowClear?: boolean;
  clearLabel?: string;
  searchable?: boolean;
  modalTitle?: string;
}

/**
 * Reusable searchable select dropdown styled consistently with `Field`.
 */
export default function SelectField({
  label,
  value,
  placeholder = 'Select an option',
  icon,
  options,
  onSelect,
  allowClear = false,
  clearLabel = 'All',
  searchable = true,
  modalTitle,
}: Props) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const selected = options.find((o) => o.value === value);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (o) =>
        o.label.toLowerCase().includes(q) ||
        (o.subtitle && o.subtitle.toLowerCase().includes(q)),
    );
  }, [options, search]);

  const handleClose = () => {
    setOpen(false);
    setSearch('');
  };

  const handlePick = (nextValue: string) => {
    onSelect(nextValue);
    handleClose();
  };

  return (
    <View style={{ marginBottom: 14 }}>
      {label ? <Text style={s.label}>{label}</Text> : null}
      <TouchableOpacity activeOpacity={0.8} style={s.box} onPress={() => setOpen(true)}>
        {icon ? <Ionicons name={icon} size={18} color={colors.muted} style={{ marginRight: 8 }} /> : null}
        <Text style={[s.valueText, !selected && { color: colors.muted }]} numberOfLines={1}>
          {selected ? selected.label : placeholder}
        </Text>
        <Ionicons name="chevron-down" size={18} color={colors.muted} />
      </TouchableOpacity>

      <Modal visible={open} animationType="slide" onRequestClose={handleClose}>
        <SafeAreaView style={s.modal} edges={['top', 'bottom']}>
          <View style={s.modalHeader}>
            <Text style={s.modalTitle}>{modalTitle ?? label ?? 'Select'}</Text>
            <TouchableOpacity onPress={handleClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <Ionicons name="close" size={24} color={colors.text} />
            </TouchableOpacity>
          </View>

          {searchable && (
            <View style={s.searchBox}>
              <Ionicons name="search" size={18} color={colors.muted} />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Search..."
                placeholderTextColor={colors.muted}
                style={s.searchInput}
                autoCorrect={false}
              />
              {search ? (
                <TouchableOpacity onPress={() => setSearch('')}>
                  <Ionicons name="close-circle" size={18} color={colors.muted} />
                </TouchableOpacity>
              ) : null}
            </View>
          )}

          <FlatList
            data={filtered}
            keyExtractor={(item) => item.value}
            keyboardShouldPersistTaps="handled"
            ListHeaderComponent={
              allowClear ? (
                <TouchableOpacity
                  style={[s.optionRow, !value && s.optionActive]}
                  onPress={() => handlePick('')}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={[s.optionLabel, !value && { color: colors.primary }]}>{clearLabel}</Text>
                  </View>
                  {!value ? <Ionicons name="checkmark" size={20} color={colors.primary} /> : null}
                </TouchableOpacity>
              ) : null
            }
            renderItem={({ item }) => {
              const active = item.value === value;
              return (
                <TouchableOpacity
                  style={[s.optionRow, active && s.optionActive]}
                  onPress={() => handlePick(item.value)}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={[s.optionLabel, active && { color: colors.primary }]}>{item.label}</Text>
                    {item.subtitle ? <Text style={s.optionSub}>{item.subtitle}</Text> : null}
                  </View>
                  {active ? <Ionicons name="checkmark" size={20} color={colors.primary} /> : null}
                </TouchableOpacity>
              );
            }}
            ListEmptyComponent={
              <View style={s.empty}>
                <Text style={s.emptyText}>No matching options found.</Text>
              </View>
            }
          />
        </SafeAreaView>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  label: { fontSize: 14, fontWeight: '600', color: colors.text, marginBottom: 6 },
  box: {
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  valueText: { flex: 1, fontSize: 15, color: colors.text },
  modal: { flex: 1, backgroundColor: colors.bg },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalTitle: { fontSize: 18, fontWeight: '800', color: colors.text },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    margin: 16,
    height: 46,
    paddingHorizontal: 12,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  searchInput: { flex: 1, fontSize: 14, color: colors.text, padding: 0 },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  optionActive: { backgroundColor: colors.primaryLight },
  optionLabel: { fontSize: 15, fontWeight: '600', color: colors.text },
  optionSub: { fontSize: 12, color: colors.muted, marginTop: 2 },
  empty: { padding: 32, alignItems: 'center' },
  emptyText: { fontSize: 14, color: colors.muted },
});
