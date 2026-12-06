import React, { useState } from 'react';
import {
  StatusBar, View, Button, Text, TextInput, StyleSheet, Alert} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import AsyncStorage from '@react-native-async-storage/async-storage';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 12,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  input: {
    borderWidth: 1,
    borderColor: '#94A3B8',
    borderRadius: 6,
    padding: 10,
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: '#94A3B8',
    borderRadius: 6,
  },
  buttonGroup: {
    gap: 10,
    marginTop: 8,
  },
});

const Edit = ({ navigation, route }) => {
  const { index, categoryId, key: initialKey, datastring } = route.params;
  const mydata = JSON.parse(datastring);

  const initialSectionIndex = mydata.findIndex(
    (section) => section.id === categoryId
  );
  const currentTask =
    initialSectionIndex !== -1
      ? mydata[initialSectionIndex]?.data?.[index]
      : null;

  const [name, setName] = useState(currentTask?.key ?? initialKey ?? '');
  const [category, setCategory] = useState(
    categoryId || mydata[0]?.id || 'school'
  );

  const saveAndReturn = async (updatedData) => {
    await AsyncStorage.setItem('task', JSON.stringify(updatedData));
    navigation.navigate('Home');
  };

  const handleSave = () => {
    const trimmed = name.trim();
    if (!trimmed) return;

    const sourceSectionIndex = mydata.findIndex(
      (section) => section.id === categoryId
    );
    const targetSectionIndex = mydata.findIndex(
      (section) => section.id === category
    );

    if (sourceSectionIndex === -1 || targetSectionIndex === -1) return;

    const existingItem = mydata[sourceSectionIndex].data[index] || {};
    const updatedItem = { ...existingItem, key: trimmed };

    if (sourceSectionIndex === targetSectionIndex) {
      mydata[sourceSectionIndex].data[index] = updatedItem;
    } else {
      mydata[sourceSectionIndex].data.splice(index, 1);
      mydata[targetSectionIndex].data.push(updatedItem);
    }

    saveAndReturn(mydata);
  };

  const handleDelete = () => {
    const sourceSectionIndex = mydata.findIndex(
      (section) => section.id === categoryId
    );
    if (sourceSectionIndex === -1) return;

    mydata[sourceSectionIndex].data.splice(index, 1);
    saveAndReturn(mydata);
  };

  const confirmDelete = () => {
    Alert.alert(
      'Delete Task',
      'Are you sure you want to delete this task?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: handleDelete },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar />
      <Text style={styles.label}>Task:</Text>
      <TextInput
        maxLength={50}
        style={styles.input}
        placeholder="Enter task name"
        value={name}
        onChangeText={(text) => setName(text)}
      />

      <Text style={styles.label}>Category:</Text>
      <View style={styles.pickerWrapper}>
        <Picker
          selectedValue={category}
          onValueChange={(value) => setCategory(value)}
        >
          {mydata.map((section) => (
            <Picker.Item
              key={section.id}
              label={section.title}
              value={section.id}
            />
          ))}
        </Picker>
      </View>

      <View style={styles.buttonGroup}>
        <Button title="Save Changes" onPress={handleSave} />
        <Button title="Delete Task" color="#DC2626" onPress={confirmDelete} />
      </View>
    </View>
  );
};

export default Edit;