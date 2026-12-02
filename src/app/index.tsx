import {
  useCallback,
  useEffect,
  useState,
} from 'react';

import {
  Alert,
  FlatList,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { useSQLiteContext } from 'expo-sqlite';

import {
  addExpense,
  deleteExpense,
  Expense,
  getFilteredExpenses,
  getFilteredTotal,
  updateExpense,
} from '../db/database';

const CATEGORIES = [
  'Food',
  'Transport',
  'Bills',
  'Other',
];

const FILTER_OPTIONS = [
  'All',
  ...CATEGORIES,
];

export default function ExpenseTrackerScreen() {
  const db = useSQLiteContext();

  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [total, setTotal] = useState(0);

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');

  const [selectedFilter, setSelectedFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const [editingId, setEditingId] =
    useState<number | null>(null);

  const loadData = useCallback(async () => {
    const data = await getFilteredExpenses(
      db,
      selectedFilter,
      searchQuery
    );

    const sum = await getFilteredTotal(
      db,
      selectedFilter,
      searchQuery
    );

    setExpenses(data);
    setTotal(sum);
  }, [db, selectedFilter, searchQuery]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const resetForm = () => {
    setTitle('');
    setAmount('');
    setCategory('Food');
    setEditingId(null);
  };

  const handleSave = async () => {
    const cleanTitle = title.trim();
    const parsedAmount = parseFloat(amount);

    if (!cleanTitle) {
      Alert.alert(
        'Invalid Input',
        'Please enter an expense title.'
      );
      return;
    }

    if (
      isNaN(parsedAmount) ||
      parsedAmount <= 0
    ) {
      Alert.alert(
        'Invalid Input',
        'Please enter a valid amount greater than 0.'
      );
      return;
    }

    try {
      if (editingId !== null) {
        await updateExpense(
          db,
          editingId,
          cleanTitle,
          parsedAmount,
          category
        );

        Alert.alert(
          'Success',
          'Expense updated successfully.'
        );
      } else {
        await addExpense(
          db,
          cleanTitle,
          parsedAmount,
          category
        );

        Alert.alert(
          'Success',
          'Expense added successfully.'
        );
      }

      resetForm();
      await loadData();
    } catch {
      Alert.alert(
        'Error',
        'Something went wrong while saving the expense.'
      );
    }
  };

  const handleEdit = (item: Expense) => {
    setEditingId(item.id);
    setTitle(item.title);
    setAmount(item.amount.toString());
    setCategory(item.category);
  };

  const handleDelete = (id: number) => {
    Alert.alert(
      'Delete Expense',
      'Are you sure you want to delete this expense?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteExpense(db, id);

              if (editingId === id) {
                resetForm();
              }

              await loadData();

              Alert.alert(
                'Deleted',
                'Expense deleted successfully.'
              );
            } catch {
              Alert.alert(
                'Error',
                'Unable to delete expense.'
              );
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

      <FlatList
        data={expenses}
        keyExtractor={(item) =>
          item.id.toString()
        }
        contentContainerStyle={
          styles.container
        }
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <>
            <View style={styles.header}>
              <Text style={styles.title}>
                Personal Expense Tracker
              </Text>

              <Text style={styles.subtitle}>
                Track your daily spending
              </Text>
            </View>

            <View style={styles.totalCard}>
              <Text style={styles.totalLabel}>
                Total Expenses
              </Text>

              <Text style={styles.totalAmount}>
                Rs. {total.toFixed(2)}
              </Text>
            </View>

            <View style={styles.formCard}>
              <Text style={styles.sectionTitle}>
                {editingId !== null
                  ? 'Update Expense'
                  : 'Add Expense'}
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Expense title"
                value={title}
                onChangeText={setTitle}
              />

              <TextInput
                style={styles.input}
                placeholder="Amount"
                value={amount}
                onChangeText={setAmount}
                keyboardType="decimal-pad"
              />

              <Text style={styles.label}>
                Category
              </Text>

              <View style={styles.categoryContainer}>
                {CATEGORIES.map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    style={[
                      styles.categoryButton,
                      category === cat &&
                        styles.categoryButtonActive,
                    ]}
                    onPress={() =>
                      setCategory(cat)
                    }
                  >
                    <Text
                      style={[
                        styles.categoryText,
                        category === cat &&
                          styles.categoryTextActive,
                      ]}
                    >
                      {cat}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.formButtonRow}>
                <TouchableOpacity
                  style={[
                    styles.addButton,
                    editingId !== null &&
                      styles.updateButton,
                  ]}
                  onPress={handleSave}
                >
                  <Text style={styles.addButtonText}>
                    {editingId !== null
                      ? 'Update Expense'
                      : '+ Add Expense'}
                  </Text>
                </TouchableOpacity>

                {editingId !== null && (
                  <TouchableOpacity
                    style={styles.cancelButton}
                    onPress={resetForm}
                  >
                    <Text
                      style={styles.cancelButtonText}
                    >
                      Cancel
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>

            <TextInput
              style={styles.searchInput}
              placeholder="Search expenses by title..."
              value={searchQuery}
              onChangeText={setSearchQuery}
            />

            <Text style={styles.filterTitle}>
              Filter by Category
            </Text>

            <View style={styles.filterContainer}>
              {FILTER_OPTIONS.map((filter) => (
                <TouchableOpacity
                  key={filter}
                  style={[
                    styles.filterButton,
                    selectedFilter === filter &&
                      styles.filterButtonActive,
                  ]}
                  onPress={() =>
                    setSelectedFilter(filter)
                  }
                >
                  <Text
                    style={[
                      styles.filterText,
                      selectedFilter === filter &&
                        styles.filterTextActive,
                    ]}
                  >
                    {filter}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.expenseTitle}>
              Expenses
            </Text>
          </>
        }
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>
              No matching expenses found.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.expenseCard}
            onPress={() => handleEdit(item)}
          >
            <View style={styles.expenseTopRow}>
              <View style={styles.expenseInfo}>
                <Text style={styles.expenseName}>
                  {item.title}
                </Text>

                <Text style={styles.expenseMeta}>
                  {item.category}
                  {'  •  '}
                  {item.date}
                </Text>
              </View>

              <Text style={styles.expenseAmount}>
                Rs. {Number(item.amount).toFixed(2)}
              </Text>
            </View>

            <View style={styles.cardBottomRow}>
              <Text style={styles.editHint}>
                Tap card to edit
              </Text>

              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() =>
                  handleDelete(item.id)
                }
              >
                <Text style={styles.deleteText}>
                  Delete
                </Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f4f6f8',
  },

  container: {
    padding: 18,
    paddingBottom: 40,
  },

  header: {
    marginBottom: 18,
  },

  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#222',
  },

  subtitle: {
    marginTop: 4,
    fontSize: 14,
    color: '#777',
  },

  totalCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 20,
    marginBottom: 18,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 5,
  },

  totalLabel: {
    fontSize: 14,
    color: '#777',
  },

  totalAmount: {
    marginTop: 7,
    fontSize: 30,
    fontWeight: '700',
    color: '#222',
  },

  formCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 18,
    marginBottom: 18,
    elevation: 2,
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: '#222',
    marginBottom: 14,
  },

  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    backgroundColor: '#fafafa',
    marginBottom: 12,
  },

  label: {
    fontWeight: '600',
    marginBottom: 10,
    color: '#444',
  },

  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 15,
  },

  categoryButton: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: '#fff',
  },

  categoryButtonActive: {
    backgroundColor: '#333',
    borderColor: '#333',
  },

  categoryText: {
    color: '#555',
    fontWeight: '500',
  },

  categoryTextActive: {
    color: '#fff',
  },

  formButtonRow: {
    flexDirection: 'row',
    gap: 10,
  },

  addButton: {
    flex: 1,
    backgroundColor: '#2563eb',
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
  },

  updateButton: {
    backgroundColor: '#16a34a',
  },

  addButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },

  cancelButton: {
    paddingHorizontal: 20,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#bbb',
    borderRadius: 10,
  },

  cancelButtonText: {
    fontWeight: '600',
    color: '#555',
  },

  searchInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: '#fff',
    marginBottom: 14,
  },

  filterTitle: {
    fontWeight: '700',
    marginBottom: 10,
    color: '#333',
  },

  filterContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },

  filterButton: {
    borderWidth: 1,
    borderColor: '#ccc',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#fff',
  },

  filterButtonActive: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },

  filterText: {
    color: '#555',
    fontWeight: '500',
  },

  filterTextActive: {
    color: '#fff',
  },

  expenseTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#222',
    marginBottom: 10,
  },

  expenseCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.07,
    shadowRadius: 4,
  },

  expenseTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },

  expenseInfo: {
    flex: 1,
    paddingRight: 10,
  },

  expenseName: {
    fontSize: 17,
    fontWeight: '700',
    color: '#222',
  },

  expenseMeta: {
    marginTop: 5,
    color: '#777',
    fontSize: 13,
  },

  expenseAmount: {
    fontSize: 17,
    fontWeight: '700',
    color: '#2563eb',
  },

  cardBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
  },

  editHint: {
    fontSize: 12,
    color: '#999',
  },

  deleteButton: {
    borderWidth: 1,
    borderColor: '#dc2626',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },

  deleteText: {
    color: '#dc2626',
    fontWeight: '600',
  },

  emptyBox: {
    paddingVertical: 30,
    alignItems: 'center',
  },

  emptyText: {
    color: '#888',
    fontSize: 14,
  },
});