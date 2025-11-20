// components/TodoItem.tsx

import { Ionicons } from '@expo/vector-icons';
import { Alert, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Todo } from '../types/todo';

interface TodoItemProps {
    todo: Todo;
    onToggleComplete: (id: string) => void;
    onDelete: (id: string) => void;
}

export default function TodoItem({ todo, onToggleComplete, onDelete }: TodoItemProps) {
    const handleDelete = () => {
        Alert.alert(
            'Eliminar Tarea',
            '¿Estás seguro de que deseas eliminar esta tarea?',
            [
                { text: 'Cancelar', style: 'cancel' },
                {
                    text: 'Eliminar',
                    style: 'destructive',
                    onPress: () => onDelete(todo.id)
                },
            ]
        );
    };

    const formatLocation = () => {
        if (!todo.location) return 'Sin ubicación';
        return `${todo.location.latitude.toFixed(4)}, ${todo.location.longitude.toFixed(4)}`;
    };

    const formatDate = () => {
        const date = new Date(todo.createdAt);
        return date.toLocaleDateString('es-ES', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <View style={styles.container}>
            {/* Checkbox y Título */}
            <View style={styles.header}>
                <TouchableOpacity
                    onPress={() => onToggleComplete(todo.id)}
                    style={styles.checkboxContainer}
                >
                    <Ionicons
                        name={todo.completed ? 'checkbox' : 'square-outline'}
                        size={28}
                        color={todo.completed ? '#4CAF50' : '#666'}
                    />
                </TouchableOpacity>

                <View style={styles.titleContainer}>
                    <Text
                        style={[
                            styles.title,
                            todo.completed && styles.completedTitle
                        ]}
                        numberOfLines={2}
                    >
                        {todo.title}
                    </Text>
                    <Text style={styles.date}>{formatDate()}</Text>
                </View>

                {/* Botón de eliminar */}
                <TouchableOpacity onPress={handleDelete} style={styles.deleteButton}>
                    <Ionicons name="trash-outline" size={24} color="#F44336" />
                </TouchableOpacity>
            </View>

            {/* Foto */}
            {todo.photoUri && (
                <View style={styles.photoContainer}>
                    <Image
                        source={{ uri: todo.photoUri }}
                        style={styles.photo}
                        resizeMode="cover"
                    />
                </View>
            )}

            {/* Ubicación */}
            {todo.location && (
                <View style={styles.locationContainer}>
                    <Ionicons name="location-outline" size={16} color="#666" />
                    <Text style={styles.locationText}>{formatLocation()}</Text>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    checkboxContainer: {
        marginRight: 12,
        paddingTop: 2,
    },
    titleContainer: {
        flex: 1,
    },
    title: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
        marginBottom: 4,
    },
    completedTitle: {
        textDecorationLine: 'line-through',
        color: '#999',
    },
    date: {
        fontSize: 12,
        color: '#999',
    },
    deleteButton: {
        padding: 4,
    },
    photoContainer: {
        marginBottom: 12,
        borderRadius: 8,
        overflow: 'hidden',
    },
    photo: {
        width: '100%',
        height: 200,
        backgroundColor: '#f0f0f0',
    },
    locationContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 8,
    },
    locationText: {
        fontSize: 12,
        color: '#666',
        marginLeft: 4,
    },
});