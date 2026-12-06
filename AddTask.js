import React, { useState } from 'react';
import { StatusBar, View, Button, Text, TextInput, StyleSheet } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import AsyncStorage from '@react-native-async-storage/async-storage';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 10,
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
});

const AddTask = ({ navigation, route }) => {
  const mydata = JSON.parse(route.params.datastring);

  const [name, setName] = useState('');
  const [category, setCategory] = useState(mydata[0]?.id || 'school');

  const setData = async (value) => {
    await AsyncStorage.setItem('task', value);
    navigation.navigate('Home');
  };

  const handleSubmit = () => {
    const trimmed = name.trim();
    if (!trimmed) return;

    const sectionIndex = mydata.findIndex((section) => section.id === category);
    if (sectionIndex === -1) return;

    const item = { key: trimmed };
    mydata[sectionIndex].data.push(item);

    const stringdata = JSON.stringify(mydata);
    setData(stringdata);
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

      <Button title="Submit" onPress={handleSubmit} />
    </View>
  );
};

export default AddTask;