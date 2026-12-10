import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Image,
    ActivityIndicator,
    RefreshControl,
    Alert
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import sponsorService, { PublicTournament } from '../../services/sponsorService';

const PublicTournamentsScreen = () => {
    const [tournaments, setTournaments] = useState<PublicTournament[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [filter, setFilter] = useState<'all' | 'upcoming' | 'active' | 'completed'>('all');

    useEffect(() => {
        loadTournaments();
    }, [filter]);

    const loadTournaments = async () => {
        try {
            setLoading(true);
            const statusFilter = filter === 'all' ? undefined : filter;
            const data = await sponsorService.getPublicTournaments(statusFilter);
            setTournaments(data);
        } catch (error) {
            console.error('Error loading tournaments:', error);
            Alert.alert('Error', 'Failed to load tournaments');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const handleJoinTournament = async (competitionId: number, entryFee: number) => {
        Alert.alert(
            'Join Tournament',
            entryFee > 0
                ? `Entry fee: ₹${entryFee.toLocaleString()}. Join this tournament?`
                : 'Join this free tournament?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Join',
                    onPress: async () => {
                        try {
                            await sponsorService.joinTournament(competitionId);
                            Alert.alert('Success', 'Successfully joined tournament!');
                            loadTournaments();
                        } catch (error: any) {
                            Alert.alert('Error', error.response?.data?.detail || 'Failed to join tournament');
                        }
                    }
                }
            ]
        );
    };

    const renderTournamentCard = ({ item }: { item: PublicTournament }) => {
        const isActive = item.status === 'active';
        const isUpcoming = item.status === 'upcoming';
        const hasEntryFee = item.entry_fee > 0;

        return (
            <TouchableOpacity style={styles.card} activeOpacity={0.9}>
                <LinearGradient
                    colors={isActive ? ['#4CAF50', '#45a049'] : ['#2196F3', '#1976D2']}
                    style={styles.cardGradient}
                >
                    {/* Sponsor Logo */}
                    {item.sponsor_logo_url && (
                        <View style={styles.sponsorBadge}>
                            <Image source={{ uri: item.sponsor_logo_url }} style={styles.sponsorLogo} />
                        </View>
                    )}

                    {/* Status Badge */}
                    <View style={[styles.statusBadge, { backgroundColor: isActive ? '#4CAF50' : '#FFC107' }]}>
                        <Text style={styles.statusText}>{item.status.toUpperCase()}</Text>
                    </View>

                    {/* Tournament Info */}
                    <View style={styles.cardContent}>
                        <Text style={styles.tournamentName}>{item.name}</Text>
                        {item.sponsor_name && (
                            <Text style={styles.sponsorName}>Sponsored by {item.sponsor_name}</Text>
                        )}
                        <Text style={styles.description} numberOfLines={2}>{item.description}</Text>

                        {/* Prize Info */}
                        <View style={styles.prizeContainer}>
                            <Ionicons name="trophy" size={20} color="#FFD700" />
                            <Text style={styles.prizeText}>
                                Prize Pool: ₹{item.prize_pool.toLocaleString()}
                            </Text>
                            <View style={styles.prizeTypeBadge}>
                                <Text style={styles.prizeTypeText}>{item.prize_type}</Text>
                            </View>
                        </View>

                        {/* Stats Row */}
                        <View style={styles.statsRow}>
                            <View style={styles.statItem}>
                                <Ionicons name="people" size={16} color="#fff" />
                                <Text style={styles.statText}>{item.participant_count} participants</Text>
                            </View>
                            {hasEntryFee && (
                                <View style={styles.statItem}>
                                    <Ionicons name="cash" size={16} color="#FFD700" />
                                    <Text style={styles.statText}>₹{item.entry_fee.toLocaleString()}</Text>
                                </View>
                            )}
                        </View>

                        {/* Dates */}
                        <View style={styles.datesContainer}>
                            <Text style={styles.dateText}>
                                {new Date(item.start_date).toLocaleDateString()} - {new Date(item.end_date).toLocaleDateString()}
                            </Text>
                        </View>

                        {/* Join Button */}
                        {isUpcoming && (
                            <TouchableOpacity
                                style={styles.joinButton}
                                onPress={() => handleJoinTournament(item.id, item.entry_fee)}
                            >
                                <LinearGradient colors={['#FFD700', '#FFA500']} style={styles.joinButtonGradient}>
                                    <Text style={styles.joinButtonText}>
                                        {hasEntryFee ? `Join (₹${item.entry_fee})` : 'Join Free'}
                                    </Text>
                                    <Ionicons name="arrow-forward" size={20} color="#000" />
                                </LinearGradient>
                            </TouchableOpacity>
                        )}
                    </View>
                </LinearGradient>
            </TouchableOpacity>
        );
    };

    const renderFilterButton = (filterType: typeof filter, label: string) => (
        <TouchableOpacity
            style={[styles.filterButton, filter === filterType && styles.filterButtonActive]}
            onPress={() => setFilter(filterType)}
        >
            <Text style={[styles.filterButtonText, filter === filterType && styles.filterButtonTextActive]}>
                {label}
            </Text>
        </TouchableOpacity>
    );

    if (loading && !refreshing) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#2196F3" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Header */}
            <LinearGradient colors={['#1a237e', '#0d47a1']} style={styles.header}>
                <Text style={styles.headerTitle}>Public Tournaments</Text>
                <Text style={styles.headerSubtitle}>Join competitions & win prizes!</Text>
            </LinearGradient>

            {/* Filters */}
            <View style={styles.filtersContainer}>
                {renderFilterButton('all', 'All')}
                {renderFilterButton('upcoming', 'Upcoming')}
                {renderFilterButton('active', 'Active')}
                {renderFilterButton('completed', 'Completed')}
            </View>

            {/* Tournament List */}
            <FlatList
                data={tournaments}
                renderItem={renderTournamentCard}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.listContent}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={loadTournaments} />
                }
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Ionicons name="trophy-outline" size={64} color="#ccc" />
                        <Text style={styles.emptyText}>No tournaments available</Text>
                    </View>
                }
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        padding: 20,
        paddingTop: 40,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#fff',
    },
    headerSubtitle: {
        fontSize: 14,
        color: '#fff',
        opacity: 0.9,
        marginTop: 5,
    },
    filtersContainer: {
        flexDirection: 'row',
        padding: 15,
        gap: 10,
    },
    filterButton: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#ddd',
    },
    filterButtonActive: {
        backgroundColor: '#2196F3',
        borderColor: '#2196F3',
    },
    filterButtonText: {
        color: '#666',
        fontWeight: '600',
    },
    filterButtonTextActive: {
        color: '#fff',
    },
    listContent: {
        padding: 15,
    },
    card: {
        marginBottom: 15,
        borderRadius: 15,
        overflow: 'hidden',
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    },
    cardGradient: {
        padding: 15,
    },
    sponsorBadge: {
        position: 'absolute',
        top: 10,
        right: 10,
        backgroundColor: '#fff',
        borderRadius: 8,
        padding: 5,
    },
    sponsorLogo: {
        width: 40,
        height: 40,
        resizeMode: 'contain',
    },
    statusBadge: {
        position: 'absolute',
        top: 10,
        left: 10,
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 5,
    },
    statusText: {
        color: '#fff',
        fontSize: 10,
        fontWeight: 'bold',
    },
    cardContent: {
        marginTop: 30,
    },
    tournamentName: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 5,
    },
    sponsorName: {
        fontSize: 12,
        color: '#fff',
        opacity: 0.9,
        marginBottom: 5,
    },
    description: {
        fontSize: 14,
        color: '#fff',
        opacity: 0.8,
        marginBottom: 15,
    },
    prizeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
        gap: 8,
    },
    prizeText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#FFD700',
    },
    prizeTypeBadge: {
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 10,
    },
    prizeTypeText: {
        fontSize: 10,
        color: '#fff',
        textTransform: 'uppercase',
    },
    statsRow: {
        flexDirection: 'row',
        gap: 15,
        marginBottom: 10,
    },
    statItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
    },
    statText: {
        fontSize: 12,
        color: '#fff',
    },
    datesContainer: {
        marginBottom: 15,
    },
    dateText: {
        fontSize: 12,
        color: '#fff',
        opacity: 0.8,
    },
    joinButton: {
        marginTop: 10,
        borderRadius: 10,
        overflow: 'hidden',
    },
    joinButtonGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 12,
        gap: 8,
    },
    joinButtonText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#000',
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 50,
    },
    emptyText: {
        fontSize: 16,
        color: '#999',
        marginTop: 10,
    },
});

export default PublicTournamentsScreen;
