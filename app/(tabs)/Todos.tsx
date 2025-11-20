// app/(tabs)/todos.tsx

import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Modal,
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

import TodoForm from '../../components/TodoForm';
import TodoItem from '../../components/TodoItem';
import { CreateTodoInput, Todo } from '../../types/todo';
import {
    createTodo,
    deleteTodo,
    getTodosByUser,
    toggleTodoComplete,
} from '../../utils/storage';

export default function TodosScreen() {
    const [todos, setTodos] = useState<Todo[]>([]);
    const [loading, setLoading] = useState(true);
    const [modalVisible, setModalVisible] = useState(false);
    const [userEmail, setUserEmail] = useState('');
    const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');

    // Obtener email del usuario desde AsyncStorage
    useEffect(() => {
        const getUserEmail = async () => {
            try {
                const email = await AsyncStorage.getItem('@user_email');
                if (email) {
                    setUserEmail(email);
                }
            } catch (error) {
                console.error('Error al obtener email:', error);
            }
        };
        getUserEmail();
    }, []);

    // Cargar tareas del usuario
    const loadTodos = async () => {
        try {
            setLoading(true);
            if (userEmail) {
                const userTodos = await getTodosByUser(userEmail);
                setTodos(userTodos);
            }
        } catch (error) {
            console.error('Error al cargar tareas:', error);
        } finally {
            setLoading(false);
        }
    };

    // Recargar tareas cuando la pantalla recibe foco
    useFocusEffect(
        useCallback(() => {
            if (userEmail) {
                loadTodos();
            }
        }, [userEmail])
    );

    // Crear nueva tarea
    const handleCreateTodo = async (input: CreateTodoInput) => {
        await createTodo(input);
        await loadTodos();
        setModalVisible(false);
    };

    // Marcar como completada/no completada
    const handleToggleComplete = async (id: string) => {
        await toggleTodoComplete(id);
        await loadTodos();
    };

    // Eliminar tarea
    const handleDeleteTodo = async (id: string) => {
        await deleteTodo(id);
        await loadTodos();
    };

    // Filtrar tareas según el filtro activo
    const getFilteredTodos = () => {
        switch (filter) {
            case 'active':
                return todos.filter(todo => !todo.completed);
            case 'completed':
                return todos.filter(todo => todo.completed);
            default:
                return todos;
        }
    };

    const filteredTodos = getFilteredTodos();

    // Estadísticas
    const totalTodos = todos.length;
    const completedTodos = todos.filter(todo => todo.completed).length;
    const activeTodos = totalTodos - completedTodos;

    if (loading) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color="#007AFF" />
                <Text style={styles.loadingText}>Cargando tareas...</Text>
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.title}>Mis Tareas</Text>
                    <Text style={styles.subtitle}>
                        {activeTodos} pendientes, {completedTodos} completadas
                    </Text>
                </View>
                <TouchableOpacity
                    style={styles.addButton}
                    onPress={() => setModalVisible(true)}
                >
                    <Ionicons name="add" size={28} color="#fff" />
                </TouchableOpacity>
            </View>

            {/* Filtros */}
            <View style={styles.filterContainer}>
                <TouchableOpacity
                    style={[styles.filterButton, filter === 'all' && styles.filterButtonActive]}
                    onPress={() => setFilter('all')}
                >
                    <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>
                        Todas ({totalTodos})
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.filterButton, filter === 'active' && styles.filterButtonActive]}
                    onPress={() => setFilter('active')}
                >
                    <Text style={[styles.filterText, filter === 'active' && styles.filterTextActive]}>
                        Pendientes ({activeTodos})
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.filterButton, filter === 'completed' && styles.filterButtonActive]}
                    onPress={() => setFilter('completed')}
                >
                    <Text style={[styles.filterText, filter === 'completed' && styles.filterTextActive]}>
                        Completadas ({completedTodos})
                    </Text>
                </TouchableOpacity>
            </View>

            {/* Lista de tareas */}
            {filteredTodos.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Ionicons name="checkmark-done-circle-outline" size={80} color="#ccc" />
                    <Text style={styles.emptyText}>
                        {filter === 'all' && 'No tienes tareas aún'}
                        {filter === 'active' && 'No hay tareas pendientes'}
                        {filter === 'completed' && 'No hay tareas completadas'}
                    </Text>
                    <TouchableOpacity
                        style={styles.emptyButton}
                        onPress={() => setModalVisible(true)}
                    >
                        <Text style={styles.emptyButtonText}>Crear primera tarea</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <FlatList
                    data={filteredTodos}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => (
                        <TodoItem
                            todo={item}
                            onToggleComplete={handleToggleComplete}
                            onDelete={handleDeleteTodo}
                        />
                    )}
                    contentContainerStyle={styles.listContainer}
                    showsVerticalScrollIndicator={false}
                />
            )}

            {/* Modal para crear tarea */}
            <Modal
                animationType="slide"
                transparent={false}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <SafeAreaView style={styles.modalContainer}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>Nueva Tarea</Text>
                        <TouchableOpacity onPress={() => setModalVisible(false)}>
                            <Ionicons name="close" size={28} color="#333" />
                        </TouchableOpacity>
                    </View>
                    <TodoForm userEmail={userEmail} onSubmit={handleCreateTodo} />
                </SafeAreaView>
            </Modal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 12,
        fontSize: 16,
        color: '#666',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#e0e0e0',
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#333',
    },
    subtitle: {
        fontSize: 14,
        color: '#666',
        marginTop: 4,
    },
    addButton: {
        backgroundColor: '#007AFF',
        width: 56,
        height: 56,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
    },
    filterContainer: {
        flexDirection: 'row',
        padding: 12,
        backgroundColor: '#fff',
        gap: 8,
    },
    filterButton: {
        flex: 1,
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 8,
        backgroundColor: '#f0f0f0',
        alignItems: 'center',
    },
    filterButtonActive: {
        backgroundColor: '#007AFF',
    },
    filterText: {
        fontSize: 13,
        fontWeight: '500',
        color: '#666',
    },
    filterTextActive: {
        color: '#fff',
    },
    listContainer: {
        padding: 16,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 32,
    },
    emptyText: {
        fontSize: 16,
        color: '#999',
        marginTop: 16,
        textAlign: 'center',
    },
    emptyButton: {
        marginTop: 24,
        paddingVertical: 12,
        paddingHorizontal: 24,
        backgroundColor: '#007AFF',
        borderRadius: 8,
    },
    emptyButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    modalContainer: {
        flex: 1,
        backgroundColor: '#fff',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#e0e0e0',
    },
    modalTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
    },
});