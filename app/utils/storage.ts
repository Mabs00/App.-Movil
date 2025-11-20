// utils/storage.ts

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system';
import { CreateTodoInput, Todo } from '../types/todo';

const TODOS_STORAGE_KEY = '@todos_storage';

// Obtener todas las tareas
export const getTodos = async (): Promise<Todo[]> => {
    try {
        const todosJson = await AsyncStorage.getItem(TODOS_STORAGE_KEY);
        if (todosJson !== null) {
            return JSON.parse(todosJson);
        }
        return [];
    } catch (error) {
        console.error('Error al obtener tareas:', error);
        return [];
    }
};

// Obtener tareas de un usuario específico
export const getTodosByUser = async (userEmail: string): Promise<Todo[]> => {
    try {
        const allTodos = await getTodos();
        return allTodos.filter(todo => todo.userEmail === userEmail);
    } catch (error) {
        console.error('Error al obtener tareas del usuario:', error);
        return [];
    }
};

// Guardar foto en el sistema de archivos local
export const savePhotoLocally = async (photoUri: string): Promise<string> => {
    try {
        const filename = `todo_photo_${Date.now()}.jpg`;
        const directory = FileSystem.documentDirectory + 'todos/';

        // Crear directorio si no existe
        const dirInfo = await FileSystem.getInfoAsync(directory);
        if (!dirInfo.exists) {
            await FileSystem.makeDirectoryAsync(directory, { intermediates: true });
        }

        const localUri = directory + filename;
        await FileSystem.copyAsync({
            from: photoUri,
            to: localUri,
        });

        return localUri;
    } catch (error) {
        console.error('Error al guardar foto:', error);
        throw error;
    }
};

// Crear una nueva tarea
export const createTodo = async (input: CreateTodoInput): Promise<Todo> => {
    try {
        let savedPhotoUri = input.photoUri;

        // Si hay foto, guardarla localmente
        if (input.photoUri) {
            savedPhotoUri = await savePhotoLocally(input.photoUri);
        }

        const newTodo: Todo = {
            id: Date.now().toString(),
            title: input.title,
            completed: false,
            photoUri: savedPhotoUri,
            location: input.location,
            userEmail: input.userEmail,
            createdAt: new Date().toISOString(),
        };

        const allTodos = await getTodos();
        const updatedTodos = [...allTodos, newTodo];
        await AsyncStorage.setItem(TODOS_STORAGE_KEY, JSON.stringify(updatedTodos));

        return newTodo;
    } catch (error) {
        console.error('Error al crear tarea:', error);
        throw error;
    }
};

// Actualizar el estado de completado de una tarea
export const toggleTodoComplete = async (todoId: string): Promise<void> => {
    try {
        const allTodos = await getTodos();
        const updatedTodos = allTodos.map(todo =>
            todo.id === todoId ? { ...todo, completed: !todo.completed } : todo
        );
        await AsyncStorage.setItem(TODOS_STORAGE_KEY, JSON.stringify(updatedTodos));
    } catch (error) {
        console.error('Error al actualizar tarea:', error);
        throw error;
    }
};

// Eliminar una tarea
export const deleteTodo = async (todoId: string): Promise<void> => {
    try {
        const allTodos = await getTodos();
        const todoToDelete = allTodos.find(todo => todo.id === todoId);

        // Eliminar la foto si existe
        if (todoToDelete?.photoUri) {
            try {
                const fileInfo = await FileSystem.getInfoAsync(todoToDelete.photoUri);
                if (fileInfo.exists) {
                    await FileSystem.deleteAsync(todoToDelete.photoUri);
                }
            } catch (error) {
                console.warn('No se pudo eliminar la foto:', error);
            }
        }

        const updatedTodos = allTodos.filter(todo => todo.id !== todoId);
        await AsyncStorage.setItem(TODOS_STORAGE_KEY, JSON.stringify(updatedTodos));
    } catch (error) {
        console.error('Error al eliminar tarea:', error);
        throw error;
    }
};

// Limpiar todas las tareas (útil para testing)
export const clearAllTodos = async (): Promise<void> => {
    try {
        await AsyncStorage.removeItem(TODOS_STORAGE_KEY);
    } catch (error) {
        console.error('Error al limpiar tareas:', error);
        throw error;
    }
};