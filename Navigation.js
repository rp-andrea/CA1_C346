import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Home from "./Home.js";
import AddTask from "./AddTask.js";
import Edit from "./Edit.js";

const Stack = createNativeStackNavigator();

const Navigation = () => {
	return(
		<NavigationContainer >
			<Stack.Navigator>
				<Stack.Screen name='Home' component={Home} options={{title: 'My Tasks'}}/>
				<Stack.Screen name='AddTask' component={AddTask} options={{title: 'Add Task'}}/>
				<Stack.Screen name='Edit' component={Edit} options={{title: 'Edit Task'}}/>
			</Stack.Navigator>
		</NavigationContainer>
	);
}

export default Navigation;