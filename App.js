import * as ImagePicker from 'expo-image-picker';
import React, {useState} from 'react';
import {
  View, Text, TextInput, StyleSheet, ScrollView,
  Image, TouchableOpacity, Modal, Alert
} from 'react-native';


const categories = [
  'All', 'Breakfast', 'Lunch', 'Dinner', 'Desserts',
  'Snacks', 'Italian', 'Indian', 'Chinese',
  'Beverages', 'Favorites', 'My Food'
];

const initialRecipes = [
  {
    id: 1,
    name: 'Vegetable Biryani',
    category: 'Indian',
    time: '30 min',
    servings: 2,
    calories: 350,
    difficulty: 'Medium',
    image: 'https://images.unsplash.com/photo-1563379091339-03246963d96c?w=600',
    ingredients: ['Rice', 'Carrots', 'Potatoes', 'Onions', 'Spices'],
    instructions: ['Wash rice', 'Cook vegetables with spices', 'Add rice and cook']
  },
  {
    id: 2,
    name: 'Pancakes',
    category: 'Breakfast',
    time: '20 min',
    servings: 2,
    calories: 250,
    difficulty: 'Easy',
    image: 'https://images.unsplash.com/photo-1528207776546-365bb710ee93?w=600',
    ingredients: ['Flour', 'Milk', 'Egg', 'Sugar'],
    instructions: ['Mix ingredients', 'Prepare batter', 'Cook on a pan']
  }
];

export default function App() {
  const [recipes, setRecipes] = useState(initialRecipes);
  const [selected, setSelected] = useState('All');
  const [favorites, setFavorites] = useState([]);
  const [detail, setDetail] = useState(null);
  const [formVisible, setFormVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const emptyForm = {
    name: '',
    image: '',
    ingredients: '',
    instructions: '',
    category: 'Indian',
    time: '30 min',
    servings: '2',
    calories: '300',
    difficulty: 'Easy'
  };

  const [form, setForm] = useState(emptyForm);

  const updateField = (key, value) => {
    setForm(old => ({...old, [key]: value}));
  };

  const toggleFavorite = id => {
    setFavorites(old =>
      old.includes(id)
        ? old.filter(x => x !== id)
        : [...old, id]
    );
  };

  const chooseImage = async () => {
    const permission =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert('Permission needed', 'Please allow photo library access.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8
    });

    if (!result.canceled) {
      updateField('image', result.assets[0].uri);
    }
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFormVisible(true);
  };

  const openEditForm = recipe => {
    setEditingId(recipe.id);
    setForm({
      ...recipe,
      ingredients: recipe.ingredients.join(', '),
      instructions: recipe.instructions.join('\n')
    });
    setDetail(null);
    setFormVisible(true);
  };

  const saveRecipe = () => {
    if (!form.name.trim() ||
        !form.image.trim() ||
        !form.ingredients.trim() ||
        !form.instructions.trim()) {
      Alert.alert('Missing information', 'Please fill all required fields.');
      return;
    }

    const recipe = {
      ...form,
      id: editingId || Date.now(),
      servings: Number(form.servings) || 2,
      calories: Number(form.calories) || 300,
      ingredients: form.ingredients.split(',').map(x => x.trim()).filter(Boolean),
      instructions: form.instructions.split('\n').map(x => x.trim()).filter(Boolean)
    };

    if (editingId) {
      setRecipes(old => old.map(r => r.id === editingId ? recipe : r));
      Alert.alert('Success', 'Recipe updated successfully!');
    } else {
      setRecipes(old => [...old, recipe]);
      Alert.alert('Success', 'Recipe added successfully!');
    }

    setFormVisible(false);
    setForm(emptyForm);
    setEditingId(null);
  };

  const deleteRecipe = id => {
    Alert.alert(
      'Delete Recipe',
      'Are you sure you want to delete this recipe?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setRecipes(old => old.filter(r => r.id !== id));
            setFavorites(old => old.filter(x => x !== id));
            setDetail(null);
          }
        }
      ]
    );
  };

  const filtered = recipes.filter(r => {
    if (selected === 'All') return true;
    if (selected === 'Favorites') return favorites.includes(r.id);
    if (selected === 'My Food') return !initialRecipes.some(x => x.id === r.id);
    return r.category === selected;
  });

  return (
    <View style={styles.container}>
      <ScrollView>
        <Text style={styles.logo}>🍴 Foodie</Text>
        <Text style={styles.heading}>Discover Recipes</Text>
        <Text style={styles.subtitle}>Find something delicious today!</Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {categories.map(c => (
            <TouchableOpacity
              key={c}
              style={[styles.category, selected === c && styles.active]}
              onPress={() => setSelected(c)}
            >
              <Text style={selected === c ? styles.activeText : styles.categoryText}>
                {c}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {selected === 'My Food' && (
          <TouchableOpacity style={styles.addButton} onPress={openAddForm}>
            <Text style={styles.addText}>＋ Add New Recipe</Text>
          </TouchableOpacity>
        )}

        <Text style={styles.section}>
          {selected === 'My Food' ? 'My Recipes' :
           selected === 'Favorites' ? 'My Favorites' : 'Popular Recipes'}
        </Text>

        {filtered.map(recipe => (
          <View style={styles.card} key={recipe.id}>
            <TouchableOpacity onPress={() => setDetail(recipe)}>
              <Image source={{uri: recipe.image}} style={styles.image}/>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.heart}
              onPress={() => toggleFavorite(recipe.id)}
            >
              <Text style={{fontSize: 25}}>
                {favorites.includes(recipe.id) ? '❤️' : '🤍'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.details}
              onPress={() => setDetail(recipe)}>
              <Text style={styles.recipeName}>{recipe.name}</Text>
              <Text>⏱ {recipe.time} • {recipe.difficulty}</Text>
              <Text>🔥 {recipe.calories} kcal • {recipe.servings} servings</Text>
              <Text style={styles.viewMore}>View Recipe →</Text>
            </TouchableOpacity>

            {selected === 'My Food' && (
              <View style={styles.actions}>
                <TouchableOpacity onPress={() => openEditForm(recipe)}>
                  <Text style={styles.edit}>✏️ Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => deleteRecipe(recipe.id)}>
                  <Text style={styles.delete}>🗑 Delete</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        ))}

        {filtered.length === 0 && (
          <Text style={styles.empty}>No recipes found. Add your first recipe!</Text>
        )}
      </ScrollView>

      {/* Add and Edit Recipe Form */}
      <Modal visible={formVisible} animationType="slide">
        <ScrollView style={styles.modal}>
          <TouchableOpacity onPress={() => setFormVisible(false)}>
            <Text style={styles.back}>← Back</Text>
          </TouchableOpacity>

          <Text style={styles.heading}>
            {editingId ? 'Edit Recipe' : 'Add New Recipe'}
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Recipe Name"
            value={form.name}
            onChangeText={v => updateField('name', v)}
          />

          <TouchableOpacity style={styles.addButton} onPress={chooseImage}>
            <Text style={styles.addText}>📷 Choose Recipe Image</Text>
          </TouchableOpacity>

          {form.image ? (
            <Image source={{uri: form.image}} style={styles.preview}/>
          ) : null}

          <TextInput
            style={styles.input}
            placeholder="Category (e.g. Indian, Italian)"
            value={form.category}
            onChangeText={v => updateField('category', v)}
          />

          <TextInput
            style={styles.input}
            placeholder="Preparation Time"
            value={form.time}
            onChangeText={v => updateField('time', v)}
          />

          <TextInput
            style={styles.input}
            placeholder="Number of Servings"
            keyboardType="numeric"
            value={String(form.servings)}
            onChangeText={v => updateField('servings', v)}
          />

          <TextInput
            style={styles.input}
            placeholder="Calories"
            keyboardType="numeric"
            value={String(form.calories)}
            onChangeText={v => updateField('calories', v)}
          />

          <TextInput
            style={styles.input}
            placeholder="Difficulty (Easy, Medium, Hard)"
            value={form.difficulty}
            onChangeText={v => updateField('difficulty', v)}
          />

          <TextInput
            style={[styles.input, styles.multiline]}
            placeholder="Ingredients (separate with commas)"
            multiline
            value={form.ingredients}
            onChangeText={v => updateField('ingredients', v)}
          />

          <TextInput
            style={[styles.input, styles.multiline]}
            placeholder="Step-by-step Instructions (one per line)"
            multiline
            value={form.instructions}
            onChangeText={v => updateField('instructions', v)}
          />

          <TouchableOpacity style={styles.addButton} onPress={saveRecipe}>
            <Text style={styles.addText}>💾 Save Recipe</Text>
          </TouchableOpacity>
        </ScrollView>
      </Modal>

      {/* Recipe Details */}
      <Modal visible={!!detail} animationType="slide">
        {detail && (
          <ScrollView style={styles.modal}>
            <TouchableOpacity onPress={() => setDetail(null)}>
              <Text style={styles.back}>← Back</Text>
            </TouchableOpacity>

            <Image source={{uri: detail.image}} style={styles.detailImage}/>
            <Text style={styles.heading}>{detail.name}</Text>
            <Text style={styles.info}>
              ⏱ {detail.time} • 👥 {detail.servings} servings
            </Text>
            <Text style={styles.info}>
              🔥 {detail.calories} kcal • ⭐ {detail.difficulty}
            </Text>

            <TouchableOpacity onPress={() => toggleFavorite(detail.id)}>
              <Text style={styles.addButton}>
                {favorites.includes(detail.id) ? '❤️ Remove Favorite' : '🤍 Add to Favorites'}
              </Text>
            </TouchableOpacity>

            <Text style={styles.section}>Ingredients</Text>
            {detail.ingredients.map((x, i) => (
              <Text style={styles.listItem} key={i}>• {x}</Text>
            ))}

            <Text style={styles.section}>Instructions</Text>
            {detail.instructions.map((x, i) => (
              <Text style={styles.listItem} key={i}>{i + 1}. {x}</Text>
            ))}

            {!initialRecipes.some(r => r.id === detail.id) && (
              <View style={styles.actions}>
                <TouchableOpacity onPress={() => openEditForm(detail)}>
                  <Text style={styles.edit}>✏️ Edit Recipe</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => deleteRecipe(detail.id)}>
                  <Text style={styles.delete}>🗑 Delete Recipe</Text>
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>
        )}
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#FFF9F0', padding: 18, paddingTop: 45},
  logo: {fontSize: 30, fontWeight: 'bold', color: '#E66A25'},
  heading: {fontSize: 25, fontWeight: 'bold', marginTop: 20},
  subtitle: {color: '#777', marginVertical: 12},
  category: {padding: 12, backgroundColor: '#F0E6DA', borderRadius: 20, marginRight: 8},
  active: {backgroundColor: '#E66A25'},
  categoryText: {color: '#333'},
  activeText: {color: 'white', fontWeight: 'bold'},
  section: {fontSize: 21, fontWeight: 'bold', marginTop: 25, marginBottom: 15},
  card: {backgroundColor: 'white', borderRadius: 15, marginBottom: 20, overflow: 'hidden'},
  image: {width: '100%', height: 180},
  details: {padding: 15},
  recipeName: {fontSize: 20, fontWeight: 'bold', marginBottom: 8},
  heart: {position: 'absolute', right: 15, top: 12, backgroundColor: 'white', borderRadius: 25, padding: 5},
  viewMore: {color: '#E66A25', fontWeight: 'bold', marginTop: 10},
  empty: {textAlign: 'center', marginTop: 30, color: '#777'},
  modal: {flex: 1, backgroundColor: '#FFF9F0', padding: 20, paddingTop: 45},
  back: {fontSize: 19, color: '#E66A25', fontWeight: 'bold', marginBottom: 15},
  detailImage: {width: '100%', height: 230, borderRadius: 15},
  info: {marginTop: 12, fontSize: 15, color: '#555'},
  listItem: {fontSize: 16, marginVertical: 7, color: '#444', lineHeight: 24},
  addButton: {backgroundColor: '#FFE5D2', padding: 15, borderRadius: 12, marginTop: 18, marginBottom: 10},
  addText: {color: '#D65A20', fontWeight: 'bold', textAlign: 'center', fontSize: 16},
  input: {backgroundColor: 'white', borderWidth: 1, borderColor: '#E5D5C5', borderRadius: 10, padding: 14, marginTop: 14, fontSize: 16},
  multiline: {minHeight: 100, textAlignVertical: 'top'},
  preview: {width: '100%', height: 180, borderRadius: 12, marginTop: 12},
  actions: {flexDirection: 'row', justifyContent: 'space-around', padding: 15},
  edit: {color: '#16834A', fontWeight: 'bold', fontSize: 16},
  delete: {color: '#D22', fontWeight: 'bold', fontSize: 16}
});