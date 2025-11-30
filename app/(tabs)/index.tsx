import { db } from "@/config/firebase";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "expo-router";
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
import { useEffect, useMemo, useState } from "react";
import { FlatList, RefreshControl, StyleSheet, View } from "react-native";
import {
  Button,
  Card,
  Dialog,
  FAB,
  Paragraph,
  Portal,
  Searchbar,
  Text,
} from "react-native-paper";

interface GroceryItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  description?: string;
}

export default function HomeScreen() {
  const [items, setItems] = useState<GroceryItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState<{
    visible: boolean;
    itemId: string | null;
  }>({
    visible: false,
    itemId: null,
  });
  const { user } = useAuth();
  const router = useRouter();

  // Filter items based on search query
  const filteredItems = useMemo(() => {
    if (!searchQuery.trim()) return items;
    const query = searchQuery.toLowerCase();
    return items.filter(
      (item) =>
        item.name.toLowerCase().includes(query) ||
        item.description?.toLowerCase().includes(query)
    );
  }, [items, searchQuery]);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, "groceries"),
      where("userId", "==", user.uid)
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const groceryItems: GroceryItem[] = [];
      snapshot.forEach((doc) => {
        groceryItems.push({ id: doc.id, ...doc.data() } as GroceryItem);
      });
      setItems(groceryItems);
      setLoading(false);
      setRefreshing(false);
    });

    return () => unsubscribe();
  }, [user]);

  const handleDelete = async () => {
    if (!deleteDialog.itemId) return;
    try {
      await deleteDoc(doc(db, "groceries", deleteDialog.itemId));
      setDeleteDialog({ visible: false, itemId: null });
    } catch (error) {
      console.error("Error deleting item:", error);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
  };

  const renderItem = ({ item }: { item: GroceryItem }) => (
    <Card style={styles.card} mode="elevated">
      <Card.Content>
        <View style={styles.cardHeader}>
          <Text variant="titleLarge">{item.name}</Text>
          <Text variant="titleMedium" style={styles.price}>
            ${item.price.toFixed(2)}
          </Text>
        </View>
        {item.description && (
          <Text variant="bodyMedium" style={styles.description}>
            {item.description}
          </Text>
        )}
        <Text variant="bodySmall" style={styles.quantity}>
          Quantity: {item.quantity}
        </Text>
      </Card.Content>
      <Card.Actions>
        <Button
          mode="outlined"
          onPress={() =>
            router.push({ pathname: "/edit-item", params: { id: item.id } })
          }
        >
          Edit
        </Button>
        <Button
          mode="contained-tonal"
          onPress={() => setDeleteDialog({ visible: true, itemId: item.id })}
          buttonColor="#d32f2f"
        >
          Delete
        </Button>
      </Card.Actions>
    </Card>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Searchbar
        placeholder="Search groceries..."
        onChangeText={setSearchQuery}
        value={searchQuery}
        style={styles.searchbar}
      />
      <FlatList
        data={filteredItems}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text variant="bodyLarge">
              {searchQuery
                ? "No items found matching your search."
                : "No groceries yet. Add your first item!"}
            </Text>
          </View>
        }
      />
      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => router.push("/add-item")}
      />
      <Portal>
        <Dialog
          visible={deleteDialog.visible}
          onDismiss={() => setDeleteDialog({ visible: false, itemId: null })}
        >
          <Dialog.Title>Delete Item</Dialog.Title>
          <Dialog.Content>
            <Paragraph>Are you sure you want to delete this item?</Paragraph>
          </Dialog.Content>
          <Dialog.Actions>
            <Button
              onPress={() => setDeleteDialog({ visible: false, itemId: null })}
            >
              Cancel
            </Button>
            <Button onPress={handleDelete} buttonColor="#d32f2f">
              Delete
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // backgroundColor: "#f5f5f5",
    backgroundColor: "black",
  },
  searchbar: {
    margin: 16,
    marginBottom: 8,
  },
  list: {
    padding: 16,
    paddingTop: 8,
  },
  card: {
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  price: {
    color: "#4caf50",
    fontWeight: "bold",
  },
  description: {
    marginTop: 4,
    marginBottom: 8,
    color: "#666",
  },
  quantity: {
    color: "#999",
  },
  fab: {
    position: "absolute",
    margin: 16,
    right: 0,
    bottom: 0,
  },
  empty: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 100,
  },
});
