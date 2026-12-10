import api from './api';

export interface Sponsor {
    id: number;
    name: string;
    description?: string;
    logo_url?: string;
    website?: string;
    is_active: boolean;
    created_at: string;
}

export interface CampusProgram {
    id: number;
    university_name: string;
    ambassador_user_id: number;
    referral_code: string;
    total_referrals: number;
    active_competitions: number;
    is_active: boolean;
    created_at: string;
}

export interface PublicTournament {
    id: number;
    name: string;
    description: string;
    competition_type: string;
    status: string;
    sponsor_name?: string;
    sponsor_logo_url?: string;
    prize_pool: number;
    prize_type: string;
    entry_fee: number;
    participant_count: number;
    start_date: string;
    end_date: string;
}

class SponsorService {
    // Get all sponsors
    async getSponsors(activeOnly: boolean = true): Promise<Sponsor[]> {
        const response = await api.get('/sponsors', { params: { active_only: activeOnly } });
        return response.data;
    }

    // Get sponsor by ID
    async getSponsor(sponsorId: number): Promise<Sponsor> {
        const response = await api.get(`/sponsors/${sponsorId}`);
        return response.data;
    }

    // Get campus programs
    async getCampusPrograms(activeOnly: boolean = true): Promise<CampusProgram[]> {
        const response = await api.get('/campus-programs', { params: { active_only: activeOnly } });
        return response.data;
    }

    // Get campus program by ID
    async getCampusProgram(programId: number): Promise<CampusProgram> {
        const response = await api.get(`/campus-programs/${programId}`);
        return response.data;
    }

    // Track referral
    async trackReferral(programId: number, referralCode: string): Promise<any> {
        const response = await api.post(`/campus-programs/${programId}/track-referral`, {
            referral_code: referralCode
        });
        return response.data;
    }

    // Get public tournaments
    async getPublicTournaments(
        statusFilter?: string,
        prizeType?: string
    ): Promise<PublicTournament[]> {
        const params: any = {};
        if (statusFilter) params.status_filter = statusFilter;
        if (prizeType) params.prize_type = prizeType;

        const response = await api.get('/public-tournaments', { params });
        return response.data;
    }

    // Join public tournament
    async joinTournament(competitionId: number): Promise<any> {
        const response = await api.post(`/competitions/${competitionId}/join`);
        return response.data;
    }

    // Create sponsored competition (admin)
    async createSponsoredCompetition(data: any): Promise<any> {
        const response = await api.post('/sponsored-competitions', data);
        return response.data;
    }
}

export default new SponsorService();
