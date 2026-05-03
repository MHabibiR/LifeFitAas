import { Component, OnInit, ViewChild } from '@angular/core';
import { Storage } from '@ionic/storage-angular';
import { IonicModule, AlertController, Platform, IonInput } from '@ionic/angular'; 
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { addIcons } from 'ionicons'; 
import { 
  personCircle, flash, statsChart, checkmarkDoneCircle,
  eggOutline, shieldHalfOutline, flameOutline, trophyOutline,
  accessibilityOutline, refreshCircleOutline, walkOutline, fitnessOutline, waterOutline, eyeOutline
} from 'ionicons/icons';
import { Keyboard } from '@capacitor/keyboard';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class HomePage implements OnInit {
  @ViewChild('namaInput', { static: false }) namaInput!: IonInput;

  currentTab: string = 'LATIHAN'; 
  userName: string = "";
  isFirstTime: boolean = true; 
  activities: any[] = [];
  isRunning: boolean = false;
  seconds: number = 0;
  timer: any;
  currentQuote: string = "";
  streak: number = 0;
  private whistleSound = new Audio('assets/sounds/whistle.mp3');
  private chimeSound = new Audio('assets/sounds/chime.mp3');

  private readonly quotes: string[] = [
    "Kesehatan adalah kekayaan terbesar! 💪",
    "Mata sehat, fokus pun meningkat! 👀",
    "Disiplin adalah jembatan antara target dan hasil. ✨",
    "Jangan berhenti sampai kamu bangga. 🔥"
  ];

  constructor(
    private storage: Storage, 
    private alertCtrl: AlertController,
    private platform: Platform 
  ) {
    this.initializeIcons();
  }

  private initializeIcons(): void {
    addIcons({
      'person-circle': personCircle,
      'flash': flash,
      'stats-chart': statsChart,
      'checkmark-done-circle': checkmarkDoneCircle,
      'egg-outline': eggOutline,
      'shield-half-outline': shieldHalfOutline,
      'flame-outline': flameOutline,
      'trophy-outline': trophyOutline,
      'accessibility-outline': accessibilityOutline,
      'refresh-circle-outline': refreshCircleOutline,
      'walk-outline': walkOutline,
      'fitness-outline': fitnessOutline,
      'water-outline': waterOutline,
      'eye-outline': eyeOutline
    });
  }

  onInputFocus(): void {
    // Fokus otomatis sudah memunculkan keyboard.
    // Pastikan input native terfokus jika belum.
    if (this.platform.is('android') || this.platform.is('ios')) {
      setTimeout(() => {
        if (this.namaInput) {
          this.namaInput.getInputElement().then(input => {
            input.focus();
          }).catch(err => {
            console.warn('Fallback native focus failed:', err);
          });
        }
      }, 50);
    }
  }

  onInputBlur(): void {
    // Biarkan OS menangani keyboard hide secara default.
  }

  async focusInput(): Promise<void> {
    if (!this.namaInput) {
      return;
    }

    try {
      await this.namaInput.setFocus();
    } catch (err) {
      console.warn('Set focus failed:', err);
    }

    try {
      const nativeInput = await this.namaInput.getInputElement();
      nativeInput.focus();
    } catch (err) {
      console.warn('Native input focus failed:', err);
    }
  }

  async ngOnInit(): Promise<void> {
    await this.storage.create();
    
    this.whistleSound.load();
    this.chimeSound.load();

    const savedName = await this.storage.get('userName');
    const lastDate = await this.storage.get('lastUpdateDate');
    const savedStreak = await this.storage.get('streak');
    const today = new Date().toDateString();

    this.streak = savedStreak ? savedStreak : 0;
    this.currentQuote = this.quotes[Math.floor(Math.random() * this.quotes.length)];

    // Inisialisasi daftar aktivitas
    this.activities = [
      { id: 1, name: 'PEREGANGAN', icon: 'accessibility-outline', done: false, color: '#4facfe' },
      { id: 2, name: 'PUTAR BAHU', icon: 'refresh-circle-outline', done: false, color: '#ff8c00' },
      { id: 3, name: 'JALAN TEMPAT', icon: 'walk-outline', done: false, color: '#00dbde' },
      { id: 4, name: 'WALL PUSH-UP', icon: 'fitness-outline', done: false, color: '#f53d3d' },
      { id: 5, name: 'MINUM AIR', icon: 'water-outline', done: false, color: '#2dd36f' },
      { id: 6, name: 'ISTIRAHAT MATA', icon: 'eye-outline', done: false, color: '#af40ff' }
    ];

    await this.loadUserData(savedName, lastDate, today);
  }

  private async loadUserData(savedName: string | null, lastDate: string | null, today: string): Promise<void> {
    if (savedName) {
      this.userName = savedName;
      this.isFirstTime = false;
      this.currentTab = 'LATIHAN';
      
      if (lastDate !== today) {
        this.resetActivitiesToday();
      } else {
        await this.loadSavedActivities();
      }

      this.showWelcomeBackAlert();
    }
  }

  private resetActivitiesToday(): void {
    this.activities.forEach(a => a.done = false);
    this.storage.set('activities', this.activities);
    this.storage.set('lastUpdateDate', new Date().toDateString());
  }

  private async loadSavedActivities(): Promise<void> {
    const savedActivities = await this.storage.get('activities');
    if (savedActivities) {
      this.activities = savedActivities;
    }
  }

  private showWelcomeBackAlert(): void {
    setTimeout(async () => {
      const backAlert = await this.alertCtrl.create({
        header: `Halo Lagi, ${this.userName}! 👋`,
        message: 'Sudah siap melanjutkan latihanmu?',
        buttons: ['GAS POL!']
      });
      await backAlert.present();
    }, 800);
  }

  async saveInitialName(): Promise<void> {
    if (!this.isValidName(this.userName)) {
      await this.showValidationAlert();
      return;
    }

    this.userName = this.userName.toUpperCase().trim();
    await this.saveName();
    await this.playSuccessSound();
    await this.showWelcomeAlert();
  }

  private isValidName(name: string | null | undefined): boolean {
    return !!(name && name.trim().length > 0);
  }

  private async showValidationAlert(): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Eits!',
      message: 'Masukkan nama dulu ya.',
      buttons: ['OKE']
    });
    await alert.present();
  }

  private async saveName(): Promise<void> {
    await this.storage.set('userName', this.userName);
    await this.storage.set('lastUpdateDate', new Date().toDateString());
    await this.initializeActivitiesToday();
    this.isFirstTime = false;
    this.currentTab = 'LATIHAN';
  }

  private async initializeActivitiesToday(): Promise<void> {
    await this.storage.set('activities', this.activities);
    await this.storage.set('streak', 0);
  }

  private async playSuccessSound(): Promise<void> {
    try {
      await this.chimeSound.play();
    } catch (error) {
      console.warn('Audio play error:', error);
    }
  }

  private async showWelcomeAlert(): Promise<void> {
    const welcomeAlert = await this.alertCtrl.create({
      header: `Selamat Datang, ${this.userName}! 🚀`,
      subHeader: 'Mari Mulai Hidup Sehat',
      message: 'Senang melihatmu bergabung! Yuk, selesaikan gerakan pertamamu hari ini agar tubuh lebih segar.',
      buttons: ['AYO MULAI!']
    });
    await welcomeAlert.present();
  }

  formatTime(sec: number): string {
    const minutes = Math.floor(sec / 60);
    const seconds = sec % 60;
    return `${minutes}:${seconds < 10 ? '0' + seconds : seconds}`;
  }

  toggleTimer(): void {
    if (this.isRunning) {
      this.stopTimer();
    } else {
      this.startTimer();
    }
    this.isRunning = !this.isRunning;
  }

  private startTimer(): void {
    try {
      this.whistleSound.play().catch(e => console.warn('Audio play error:', e));
    } catch (error) {
      console.warn('Audio initialization error:', error);
    }
    this.timer = setInterval(() => {
      this.seconds++;
    }, 1000);
  }

  private stopTimer(): void {
    clearInterval(this.timer);
  }

  async toggleDone(item: any): Promise<void> {
    item.done = !item.done;
    if (item.done) {
      await this.playSuccessSound();
      this.streak++;
      await this.storage.set('streak', this.streak);
    }
    await this.storage.set('activities', this.activities);
  }

  async resetName(): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Ganti Profil?',
      message: 'Semua progres akan dihapus.',
      buttons: [
        { text: 'Batal', role: 'cancel' },
        {
          text: 'Ya, Ganti',
          handler: async () => {
            await this.clearUserData();
          }
        }
      ]
    });
    await alert.present();
  }

  private async clearUserData(): Promise<void> {
    await this.storage.clear();
    this.activities.forEach(a => a.done = false);
    this.userName = '';
    this.streak = 0;
    this.seconds = 0;
    this.isFirstTime = true;
  }

  getPercent(): number {
    const finishedCount = this.activities.filter(a => a.done).length;
    const totalCount = this.activities.length;
    return totalCount > 0 ? Math.round((finishedCount / totalCount) * 100) : 0;
  }

  getLevel(): { rank: string; icon: string; color: string } {
    const totalDone = this.activities.filter(a => a.done).length;
    
    if (totalDone === 0) {
      return { rank: 'NEWBIE', icon: 'egg-outline', color: '#aaa' };
    } else if (totalDone <= 2) {
      return { rank: 'WARRIOR', icon: 'shield-half-outline', color: '#4facfe' };
    } else if (totalDone <= 4) {
      return { rank: 'ELITE', icon: 'flame-outline', color: '#ff8c00' };
    } else {
      return { rank: 'LEGEND', icon: 'trophy-outline', color: '#f53d3d' };
    }
  }
}