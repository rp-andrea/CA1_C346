import React, {useCallback, useState} from 'react';
import {StatusBar, Button, SectionList, StyleSheet, Text, TouchableOpacity, View, Alert} from 'react-native';
import { datasource } from './Data.js';
import AsyncStorage from '@react-native-async-storage/async-storage'
import { useFocusEffect } from '@react-navigation/native';
import {FontAwesome6} from "@expo/vector-icons";

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: '#F8FAFC',
		paddingHorizontal: 14,
		paddingTop: 12,
		paddingBottom: 40,
	},
	topBar: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		marginBottom: 18,
		gap: 12,
	},
	addButtonWrapper: {
	  	flex: 1,
	},
	completionButton: {
		flexDirection: 'row',
		alignItems: 'center',
		backgroundColor: '#E2E8F0',
		paddingHorizontal: 12,
		paddingVertical: 9,
		borderRadius: 8,
		gap: 6,
	},
	completionButtonText: {
		fontSize: 13,
		fontWeight: 'bold',
		color: '#0F172A',
	},
	listContent: {
	  	paddingBottom: 24,
	},
	headerRow: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'center',
		paddingVertical: 10,
		paddingHorizontal: 14,
		marginTop: 12,
		marginBottom: 8,
		borderRadius: 8,
		gap: 8,
	},
	headerText: {
		fontSize: 18,
		color: '#0F172A',
		fontWeight: 'bold',
	},
	headerChevron: {
	  	marginLeft: 'auto',
	},
	taskCard: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		backgroundColor: '#FFFFFF',
		borderWidth: 1,
		borderColor: '#CBD5E1',
		borderRadius: 8,
		marginBottom: 8,
		paddingRight: 12,
	},
	taskPressable: {
		flex: 1,
		paddingVertical: 12,
		paddingHorizontal: 14,
	},
	textStyle: {
		fontSize: 15,
		color: '#1E293B',
	},
	completedText: {
		textDecorationLine: 'line-through',
		color: '#94A3B8',
	},
	checkButton: {
	  	padding: 8,
	},
	emptyText: {
		fontSize: 13,
		fontStyle: 'italic',
		color: '#64748B',
		textAlign: 'center',
		paddingVertical: 10,
		marginBottom: 8,
		backgroundColor: '#F1F5F9',
		borderRadius: 8,
	},
  });
  
  const Home = ({ navigation }) => {
	const [mydata, setMyData] = useState([]);
	const [collapsedIds, setCollapsedIds] = useState({});
  
	useFocusEffect(
	  useCallback(() => {
		const getData = async () => {
		  try {
			const datastr = await AsyncStorage.getItem('task');
			setMyData(datastr != null ? JSON.parse(datastr) : datasource);
		  } catch (err) {
			setMyData(datasource);
		  }
		};
  
		getData();
	  }, [])
	);
  
	const { completedCount, totalCount } = mydata.reduce(
	  	(acc, section) => {
			const items = section.data || [];
			acc.totalCount += items.length;
			acc.completedCount += items.filter((task) => Boolean(task.completed)).length;
			return acc;
		},
	  	{ completedCount: 0, totalCount: 0 }
	);
  
	const completionPercent =
		totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

	const handleShowCompletion = () => {
		Alert.alert(
			'Task Progress',
			`${completedCount}/${totalCount} tasks completed (${completionPercent}%)`
	  	);
	};
  
	const toggleComplete = async (sectionTitle, itemIndex) => {
		const updatedData = mydata.map((section) => {
			if (section.title !== sectionTitle) return section;
	
			const updatedItems = section.data.map((task, idx) => {
				if (idx !== itemIndex) return task;
				return { ...task, completed: !task.completed };
			});
	
		return { ...section, data: updatedItems };
	  	});
  
	  	setMyData(updatedData);
		try {
			await AsyncStorage.setItem('task', JSON.stringify(updatedData));
		} catch (err) {}
	};
  
	const toggleCategory = (sectionId, fallbackTitle) => {
		const key = sectionId || fallbackTitle;
		setCollapsedIds((prev) => ({
			...prev,
			[key]: !prev[key],
		}));
	};
  
	const sectionsForList = mydata.map((section) => {
		const key = section.id || section.title;
		const isCollapsed = Boolean(collapsedIds[key]);
		const fullData = section.data || [];

		return {
			...section,
			_key: key,
			_isCollapsed: isCollapsed,
			_isTrulyEmpty: fullData.length === 0,
			data: isCollapsed ? [] : fullData,
		};
	});
  
	const renderItem = ({ item, index, section }) => {
		const isCompleted = Boolean(item.completed);
  
		return (
			<View style={styles.taskCard}>
			<TouchableOpacity
				style={styles.taskPressable}
				onPress={() => {
				const datastr = JSON.stringify(mydata);
				navigation.navigate('Edit', {
					index,
					type: section.title,
					categoryId: item.categoryId || section.id,
					key: item.key,
					datastring: datastr,
				});
				}}
			>
				<Text style={[styles.textStyle, isCompleted && styles.completedText]}>
				{item.key}
				</Text>
			</TouchableOpacity>
	
			<TouchableOpacity
				style={styles.checkButton}
				onPress={() => toggleComplete(section.title, index)}
			>
				<FontAwesome6
				name={isCompleted ? 'circle-check' : 'circle'}
				size={20}
				color={isCompleted ? '#16A34A' : '#94A3B8'}
				solid={isCompleted}
				/>
			</TouchableOpacity>
			</View>
		);
	};
  
	return (
		<View style={styles.container}>
			<StatusBar />
			<View style={styles.topBar}>
				<View style={styles.addButtonWrapper}>
					<Button
						title="Add Task"
						onPress={() => {
							const datastr = JSON.stringify(mydata);
							navigation.navigate('AddTask', { datastring: datastr });
						}}
					/>
				</View>

				<TouchableOpacity
					activeOpacity={0.75}
					style={styles.completionButton}
					onPress={handleShowCompletion}
				>
					<Text style={styles.completionButtonText}>Show Status</Text>
				</TouchableOpacity>
			</View>

			<SectionList
				sections={sectionsForList}
				contentContainerStyle={styles.listContent}
				keyExtractor={(item, index) => `${item.key}-${index}`}
				renderItem={renderItem}
				renderSectionHeader={({ section }) => (
					<TouchableOpacity
						activeOpacity={0.8}
						style={[styles.headerRow, { backgroundColor: section.colour }]}
						onPress={() => toggleCategory(section.id, section.title)}
					>
						{section.icon && (
							<FontAwesome6 name={section.icon} size={18} color="#0F172A" solid />
						)}
						<Text style={styles.headerText}>{section.title}</Text>
						<FontAwesome6
							name={section._isCollapsed ? 'chevron-down' : 'chevron-up'}
							size={15}
							color="#0F172A"
							style={styles.headerChevron}
						/>
					</TouchableOpacity>
				)}
				renderSectionFooter={({ section }) => {
					if (section._isCollapsed || !section._isTrulyEmpty) return null;
				return <Text style={styles.emptyText}>No tasks yet</Text>;
				}}
			/>
		</View>
	);
};
  
export default Home;