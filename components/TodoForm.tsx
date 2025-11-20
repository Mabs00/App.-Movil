// components/TodoForm.tsx

import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { CreateTodoInput, Location as LocationType } from '../types/todo';

interface TodoFormProps {
    userEmail: string;
    onSubmit: (input: CreateTodoInput) => Promise<void>;
}

export default function TodoForm({ userEmail, onSubmit }: TodoFormProps) {
    const [title, setTitle] = useState('');
    const [photoUri, setPhotoUri] = useState<string | null>(null);
    const [location, setLocation] = useState<LocationType | null>(null);
    const [loading, setLoading] = useState(false);

    // Solicitar permisos de cámara
    const requestCameraPermission = async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert(
                'Permisos necesarios',
                'Se necesitan permisos de cámara para tomar fotos.'
            );
            return false;
        }
        return true;
    };

    // Solicitar permisos de ubicación
    const requestLocationPermission = async () => {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert(
                'Permisos necesarios',
                'Se necesitan permisos de ubicación para obtener tu posición.'
            );
            return false;
        }
        return true;
    };

    // Tomar foto con cámara
    const takePhoto = async () => {
        const hasPermission = await requestCameraPermission();
        if (!hasPermission) return;

        const result = await ImagePicker.launchCameraAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.8,
        });

        if (!result.canceled && result.assets[0]) {
            setPhotoUri(result.assets[0].uri);
        }
    };

    // Seleccionar foto de galería
    const pickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.8,
        });

        if (!result.canceled && result.assets[0]) {
            setPhotoUri(result.assets[0].uri);
        }
    };

    // Obtener ubicación actual
    const getCurrentLocation = async () => {
        const hasPermission = await requestLocationPermission();
        if (!hasPermission) return;

        try {
            setLoading(true);
            const locationResult = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.Balanced,
            });

            const newLocation: LocationType = {
                latitude: locationResult.coords.latitude,
                longitude: locationResult.coords.longitude,
                timestamp: locationResult.timestamp,
            };

            setLocation(newLocation);
            Alert.alert('Ubicación obtenida', 'Se ha registrado tu ubicación actual.');
        } catch (error) {
            console.error('Error al obtener ubicación:', error);
            Alert.alert('Error', 'No se pudo obtener la ubicación.');
        } finally {
            setLoading(false);
        }
    };

    // Manejar envío del formulario
    const handleSubmit = async () => {
        if (!title.trim()) {
            Alert.alert('Campo requerido', 'Por favor ingresa un título para la tarea.');
            return;
        }

        try {
            setLoading(true);

            const input: CreateTodoInput = {
                title: title.trim(),
                photoUri,
                location,
                userEmail,
            };

            await onSubmit(input);

            // Limpiar formulario
            setTitle('');
            setPhotoUri(null);
            setLocation(null);

            Alert.alert('¡Éxito!', 'Tarea creada correctamente.');
        } catch (error) {
            console.error('Error al crear tarea:', error);
            Alert.alert('Error', 'No se pudo crear la tarea.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            {/* Título */}
            <View style={styles.inputContainer}>
                <Text style={styles.label}>Título de la tarea *</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Ej: Comprar leche"
                    value={title}
                    onChangeText={setTitle}
                    maxLength={100}
                />
            </View>

            {/* Foto */}
            <View style={styles.section}>
                <Text style={styles.label}>Foto (opcional)</Text>
                {photoUri ? (
                    <View style={styles.photoPreview}>
                        <Image source={{ uri: photoUri }} style={styles.photo} />
                        <TouchableOpacity
                            style={styles.removePhotoButton}
                            onPress={() => setPhotoUri(null)}
                        >
                            <Ionicons name="close-circle" size={32} color="#F44336" />
                        </TouchableOpacity>
                    </View>
                ) : (
                    <View style={styles.photoButtons}>
                        <TouchableOpacity style={styles.photoButton} onPress={takePhoto}>
                            <Ionicons name="camera" size={24} color="#007AFF" />
                            <Text style={styles.photoButtonText}>Tomar Foto</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.photoButton} onPress={pickImage}>
                            <Ionicons name="images" size={24} color="#007AFF" />
                            <Text style={styles.photoButtonText}>Galería</Text>
                        </TouchableOpacity>
                    </View>
                )}
            </View>

            {/* Ubicación */}
            <View style={styles.section}>
                <Text style={styles.label}>Ubicación (opcional)</Text>
                {location ? (
                    <View style={styles.locationInfo}>
                        <Ionicons name="location" size={20} color="#4CAF50" />
                        <Text style={styles.locationText}>
                            Lat: {location.latitude.toFixed(4)}, Lng: {location.longitude.toFixed(4)}
                        </Text>
                        <TouchableOpacity onPress={() => setLocation(null)}>
                            <Ionicons name="close-circle" size={20} color="#F44336" />
                        </TouchableOpacity>
                    </View>
                ) : (
                    <TouchableOpacity
                        style={styles.locationButton}
                        onPress={getCurrentLocation}
                        disabled={loading}
                    >
                        <Ionicons name="location-outline" size={24} color="#007AFF" />
                        <Text style={styles.locationButtonText}>Obtener Ubicación</Text>
                    </TouchableOpacity>
                )}
            </View>

            {/* Botón de crear */}
            <TouchableOpacity
                style={[styles.submitButton, loading && styles.submitButtonDisabled]}
                onPress={handleSubmit}
                disabled={loading}
            >
                {loading ? (
                    <ActivityIndicator color="#fff" />
                ) : (
                    <>
                        <Ionicons name="add-circle" size={24} color="#fff" />
                        <Text style={styles.submitButtonText}>Crear Tarea</Text>
                    </>
                )}
            </TouchableOpacity>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
    },
    inputContainer: {
        marginBottom: 20,
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
        marginBottom: 8,
    },
    input: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
        backgroundColor: '#fff',
    },
    section: {
        marginBottom: 20,
    },
    photoButtons: {
        flexDirection: 'row',
        gap: 12,
    },
    photoButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 12,
        borderWidth: 1,
        borderColor: '#007AFF',
        borderRadius: 8,
        gap: 8,
    },
    photoButtonText: {
        color: '#007AFF',
        fontSize: 14,
        fontWeight: '500',
    },
    photoPreview: {
        position: 'relative',
        borderRadius: 8,
        overflow: 'hidden',
    },
    photo: {
        width: '100%',
        height: 200,
        backgroundColor: '#f0f0f0',
    },
    removePhotoButton: {
        position: 'absolute',
        top: 8,
        right: 8,
        backgroundColor: '#fff',
        borderRadius: 16,
    },
    locationButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 12,
        borderWidth: 1,
        borderColor: '#007AFF',
        borderRadius: 8,
        gap: 8,
    },
    locationButtonText: {
        color: '#007AFF',
        fontSize: 14,
        fontWeight: '500',
    },
    locationInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        backgroundColor: '#E8F5E9',
        borderRadius: 8,
        gap: 8,
    },
    locationText: {
        flex: 1,
        fontSize: 12,
        color: '#333',
    },
    submitButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#007AFF',
        padding: 16,
        borderRadius: 8,
        gap: 8,
        marginBottom: 20,
    },
    submitButtonDisabled: {
        backgroundColor: '#999',
    },
    submitButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});