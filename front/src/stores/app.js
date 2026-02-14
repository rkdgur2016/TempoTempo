import { defineStore } from 'pinia';
import { translations } from '../translations';

export const useAppStore = defineStore('app', {
    state: () => ({
        // Auth
        loggedInEmail: '',
        isGuest: false,

        // User Bio Data
        userInfo: {
            height: 0,
            weight: 0,
            skeletalMuscle: 0,
            age: 0,
            gender: '',
            level: 'beginner',
            goal: 'hypertrophy',
            subscribeState: 0,
            grade: 0
        },

        // Workout Config
        workoutInfo: {
            exercise: '',
            weight: 40,
            reps: 10,
            setCount: 1
        },

        // Calculated Result
        calculatedTempo: null,

        // UI State
        language: localStorage.getItem('lang') || 'ko',
        theme: localStorage.getItem('theme') || 'dark',
        isLoaded: false
    }),

    getters: {
        t: (state) => translations[state.language],
        isProfileComplete: (state) =>
            state.userInfo.height > 0 &&
            state.userInfo.weight > 0 &&
            state.userInfo.skeletalMuscle > 0 &&
            state.userInfo.age > 0 &&
            (state.userInfo.gender === 1 || state.userInfo.gender === 2) &&
            state.userInfo.goal !== '',
        isSubscribed: (state) => state.userInfo.subscribeState === 1
    },

    actions: {
        setLanguage(lang) {
            this.language = lang;
            localStorage.setItem('lang', lang);
        },
        setTheme(theme) {
            this.theme = theme;
            localStorage.setItem('theme', theme);
            document.documentElement.className = theme;
        },
        setUserInfo(info) {
            this.userInfo = { ...this.userInfo, ...info };
        },
        setWorkoutInfo(info) {
            this.workoutInfo = { ...this.workoutInfo, ...info };
        },
        setCalculatedTempo(result) {
            // console.log('Setting calculatedTempo in store:', result); // Removed for production
            this.calculatedTempo = result;
        },
        login(email, info) {
            this.loggedInEmail = email;
            this.isGuest = false;
            if (info) this.setUserInfo(info);
        },
        loginAsGuest() {
            this.loggedInEmail = '';
            this.isGuest = true;
            this.setUserInfo({
                height: 0,
                weight: 0,
                skeletalMuscle: 0,
                age: 0, // Guest might not have age/gender initially
                gender: '',
                level: 'beginner',
                goal: 'hypertrophy'
            });
        },
        logout() {
            this.loggedInEmail = '';
            this.isGuest = false;
            this.calculatedTempo = null;
        },


    }
});