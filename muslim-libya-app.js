// Muslim Libya - Islamic App JavaScript

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', () => {
    initApp();
});

function initApp() {
    // Hide splash screen after 2.5 seconds
    setTimeout(() => {
        document.getElementById('splashScreen').classList.add('hidden');
        document.getElementById('mainApp').classList.add('visible');
    }, 2500);

    // Initialize all modules
    initNavigation();
    initDateTime();
    initPrayerTimes();
    initQuran();
    initTasbeeh();
    initDua();
    initQibla();
    initChatbot();
    initTheme();
    initLanguage();
}

// ===== NAVIGATION =====
function initNavigation() {
    const navBtns = document.querySelectorAll('.nav-btn');
    const sections = document.querySelectorAll('.section');

    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetSection = btn.dataset.section;

            // Update active nav button
            navBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Show target section
            sections.forEach(s => s.classList.remove('active'));
            document.getElementById(targetSection).classList.add('active');
        });
    });
}

// ===== DATE & TIME =====
function initDateTime() {
    updateDateTime();
    setInterval(updateDateTime, 1000);
}

function updateDateTime() {
    const now = new Date();

    // Current Time
    const timeStr = now.toLocaleTimeString('ar-LY', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    });
    document.getElementById('currentTime').textContent = timeStr;

    // Gregorian Date
    const gregorianDate = now.toLocaleDateString('ar-LY', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    document.getElementById('gregorianDate').textContent = gregorianDate;

    // Hijri Date (simulation - would use API in production)
    const hijriDate = getHijriDate(now);
    document.getElementById('hijriDate').textContent = hijriDate;

    // Check if Ramadan
    checkRamadan();
}

function getHijriDate(date) {
    // This is a simplified conversion. Use proper Hijri calendar API in production
    const hijriMonths = [
        'محرم', 'صفر', 'ربيع الأول', 'ربيع الثاني', 'جمادى الأولى', 'جمادى الآخرة',
        'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'
    ];

    // Approximate Hijri year (simplified)
    const hijriYear = 1448; // Would calculate properly with API
    const hijriMonth = Math.floor(Math.random() * 12); // Demo purposes
    const hijriDay = Math.floor(Math.random() * 29) + 1;

    return `${hijriDay} ${hijriMonths[hijriMonth]} ${hijriYear}`;
}

function checkRamadan() {
    // Check if current month is Ramadan (would use API)
    const isRamadan = false; // Demo - would check actual date
    const banner = document.getElementById('ramadanText');

    if (isRamadan) {
        banner.textContent = 'رمضان كريم';
    } else {
        banner.textContent = 'قريباً في رمضان';
    }
}

// ===== PRAYER TIMES =====
let prayerTimesData = {};

async function initPrayerTimes() {
    // Get user location
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            position => {
                const { latitude, longitude } = position.coords;
                fetchPrayerTimes(latitude, longitude);
                updateLocationName(latitude, longitude);
            },
            error => {
                console.log('Location error:', error);
                // Default to Tripoli, Libya
                fetchPrayerTimes(32.8872, 13.1913);
                document.getElementById('cityName').textContent = 'طرابلس';
            }
        );
    } else {
        // Default to Tripoli
        fetchPrayerTimes(32.8872, 13.1913);
        document.getElementById('cityName').textContent = 'طرابلس';
    }

    // Update countdown every second
    setInterval(updatePrayerCountdown, 1000);
}

async function fetchPrayerTimes(lat, lon) {
    try {
        const date = new Date();
        const timestamp = Math.floor(date.getTime() / 1000);

        // Using AlAdhan API for prayer times
        const response = await fetch(
            `https://api.aladhan.com/v1/timings/${timestamp}?latitude=${lat}&longitude=${lon}&method=5`
        );
        const data = await response.json();

        if (data.code === 200) {
            prayerTimesData = data.data.timings;
            displayPrayerTimes();
        }
    } catch (error) {
        console.error('Error fetching prayer times:', error);
        // Set demo times
        prayerTimesData = {
            Fajr: '05:30',
            Sunrise: '07:00',
            Dhuhr: '12:45',
            Asr: '15:30',
            Maghrib: '18:15',
            Isha: '19:45'
        };
        displayPrayerTimes();
    }
}

function displayPrayerTimes() {
    document.getElementById('fajrTime').textContent = prayerTimesData.Fajr;
    document.getElementById('sunriseTime').textContent = prayerTimesData.Sunrise;
    document.getElementById('dhuhrTime').textContent = prayerTimesData.Dhuhr;
    document.getElementById('asrTime').textContent = prayerTimesData.Asr;
    document.getElementById('maghribTime').textContent = prayerTimesData.Maghrib;
    document.getElementById('ishaTime').textContent = prayerTimesData.Isha;
}

function updatePrayerCountdown() {
    const now = new Date();
    const prayers = [
        { name: 'الفجر', nameEn: 'Fajr', time: prayerTimesData.Fajr },
        { name: 'الظهر', nameEn: 'Dhuhr', time: prayerTimesData.Dhuhr },
        { name: 'العصر', nameEn: 'Asr', time: prayerTimesData.Asr },
        { name: 'المغرب', nameEn: 'Maghrib', time: prayerTimesData.Maghrib },
        { name: 'العشاء', nameEn: 'Isha', time: prayerTimesData.Isha }
    ];

    let nextPrayer = null;

    for (const prayer of prayers) {
        if (!prayer.time) continue;

        const [hours, minutes] = prayer.time.split(':').map(Number);
        const prayerDate = new Date();
        prayerDate.setHours(hours, minutes, 0, 0);

        if (prayerDate > now) {
            nextPrayer = { ...prayer, date: prayerDate };
            break;
        }
    }

    // If no prayer found today, use Fajr from tomorrow
    if (!nextPrayer && prayers[0].time) {
        const [hours, minutes] = prayers[0].time.split(':').map(Number);
        const prayerDate = new Date();
        prayerDate.setDate(prayerDate.getDate() + 1);
        prayerDate.setHours(hours, minutes, 0, 0);
        nextPrayer = { ...prayers[0], date: prayerDate };
    }

    if (nextPrayer) {
        const diff = nextPrayer.date - now;
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);

        document.getElementById('nextPrayerName').textContent = nextPrayer.name;
        document.getElementById('countdown').textContent =
            `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

        // Highlight active prayer card
        document.querySelectorAll('.prayer-card').forEach(card => {
            card.classList.remove('active');
        });
        const activeCard = document.querySelector(`[data-prayer="${nextPrayer.nameEn.toLowerCase()}"]`);
        if (activeCard) {
            activeCard.classList.add('active');
        }
    }
}

async function updateLocationName(lat, lon) {
    try {
        // Using a reverse geocoding API (OpenStreetMap Nominatim)
        const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&accept-language=ar`
        );
        const data = await response.json();

        const city = data.address.city || data.address.town || data.address.village || 'Libya';
        document.getElementById('cityName').textContent = city;
    } catch (error) {
        console.error('Error fetching location name:', error);
        document.getElementById('cityName').textContent = 'ليبيا';
    }
}

// ===== QURAN MODULE =====
const surahs = [
    { number: 1, name: 'الفاتحة', nameEn: 'Al-Fatihah', verses: 7 },
    { number: 2, name: 'البقرة', nameEn: 'Al-Baqarah', verses: 286 },
    { number: 3, name: 'آل عمران', nameEn: 'Ali Imran', verses: 200 },
    { number: 4, name: 'النساء', nameEn: 'An-Nisa', verses: 176 },
    { number: 5, name: 'المائدة', nameEn: 'Al-Maidah', verses: 120 },
    { number: 6, name: 'الأنعام', nameEn: 'Al-Anam', verses: 165 },
    { number: 7, name: 'الأعراف', nameEn: 'Al-Araf', verses: 206 },
    { number: 8, name: 'الأنفال', nameEn: 'Al-Anfal', verses: 75 },
    { number: 9, name: 'التوبة', nameEn: 'At-Tawbah', verses: 129 },
    { number: 10, name: 'يونس', nameEn: 'Yunus', verses: 109 },
    { number: 11, name: 'هود', nameEn: 'Hud', verses: 123 },
    { number: 12, name: 'يوسف', nameEn: 'Yusuf', verses: 111 },
    { number: 13, name: 'الرعد', nameEn: 'Ar-Rad', verses: 43 },
    { number: 14, name: 'إبراهيم', nameEn: 'Ibrahim', verses: 52 },
    { number: 15, name: 'الحجر', nameEn: 'Al-Hijr', verses: 99 },
    { number: 16, name: 'النحل', nameEn: 'An-Nahl', verses: 128 },
    { number: 17, name: 'الإسراء', nameEn: 'Al-Isra', verses: 111 },
    { number: 18, name: 'الكهف', nameEn: 'Al-Kahf', verses: 110 },
    { number: 19, name: 'مريم', nameEn: 'Maryam', verses: 98 },
    { number: 20, name: 'طه', nameEn: 'Taha', verses: 135 },
    { number: 21, name: 'الأنبياء', nameEn: 'Al-Anbiya', verses: 112 },
    { number: 22, name: 'الحج', nameEn: 'Al-Hajj', verses: 78 },
    { number: 23, name: 'المؤمنون', nameEn: 'Al-Muminun', verses: 118 },
    { number: 24, name: 'النور', nameEn: 'An-Nur', verses: 64 },
    { number: 25, name: 'الفرقان', nameEn: 'Al-Furqan', verses: 77 },
    { number: 26, name: 'الشعراء', nameEn: 'Ash-Shuara', verses: 227 },
    { number: 27, name: 'النمل', nameEn: 'An-Naml', verses: 93 },
    { number: 28, name: 'القصص', nameEn: 'Al-Qasas', verses: 88 },
    { number: 29, name: 'العنكبوت', nameEn: 'Al-Ankabut', verses: 69 },
    { number: 30, name: 'الروم', nameEn: 'Ar-Rum', verses: 60 },
    { number: 31, name: 'لقمان', nameEn: 'Luqman', verses: 34 },
    { number: 32, name: 'السجدة', nameEn: 'As-Sajdah', verses: 30 },
    { number: 33, name: 'الأحزاب', nameEn: 'Al-Ahzab', verses: 73 },
    { number: 34, name: 'سبأ', nameEn: 'Saba', verses: 54 },
    { number: 35, name: 'فاطر', nameEn: 'Fatir', verses: 45 },
    { number: 36, name: 'يس', nameEn: 'Ya-Sin', verses: 83 },
    { number: 37, name: 'الصافات', nameEn: 'As-Saffat', verses: 182 },
    { number: 38, name: 'ص', nameEn: 'Sad', verses: 88 },
    { number: 39, name: 'الزمر', nameEn: 'Az-Zumar', verses: 75 },
    { number: 40, name: 'غافر', nameEn: 'Ghafir', verses: 85 },
    { number: 41, name: 'فصلت', nameEn: 'Fussilat', verses: 54 },
    { number: 42, name: 'الشورى', nameEn: 'Ash-Shura', verses: 53 },
    { number: 43, name: 'الزخرف', nameEn: 'Az-Zukhruf', verses: 89 },
    { number: 44, name: 'الدخان', nameEn: 'Ad-Dukhan', verses: 59 },
    { number: 45, name: 'الجاثية', nameEn: 'Al-Jathiyah', verses: 37 },
    { number: 46, name: 'الأحقاف', nameEn: 'Al-Ahqaf', verses: 35 },
    { number: 47, name: 'محمد', nameEn: 'Muhammad', verses: 38 },
    { number: 48, name: 'الفتح', nameEn: 'Al-Fath', verses: 29 },
    { number: 49, name: 'الحجرات', nameEn: 'Al-Hujurat', verses: 18 },
    { number: 50, name: 'ق', nameEn: 'Qaf', verses: 45 },
    { number: 51, name: 'الذاريات', nameEn: 'Adh-Dhariyat', verses: 60 },
    { number: 52, name: 'الطور', nameEn: 'At-Tur', verses: 49 },
    { number: 53, name: 'النجم', nameEn: 'An-Najm', verses: 62 },
    { number: 54, name: 'القمر', nameEn: 'Al-Qamar', verses: 55 },
    { number: 55, name: 'الرحمن', nameEn: 'Ar-Rahman', verses: 78 },
    { number: 56, name: 'الواقعة', nameEn: 'Al-Waqiah', verses: 96 },
    { number: 57, name: 'الحديد', nameEn: 'Al-Hadid', verses: 29 },
    { number: 58, name: 'المجادلة', nameEn: 'Al-Mujadila', verses: 22 },
    { number: 59, name: 'الحشر', nameEn: 'Al-Hashr', verses: 24 },
    { number: 60, name: 'الممتحنة', nameEn: 'Al-Mumtahanah', verses: 13 },
    { number: 61, name: 'الصف', nameEn: 'As-Saf', verses: 14 },
    { number: 62, name: 'الجمعة', nameEn: 'Al-Jumuah', verses: 11 },
    { number: 63, name: 'المنافقون', nameEn: 'Al-Munafiqun', verses: 11 },
    { number: 64, name: 'التغابن', nameEn: 'At-Taghabun', verses: 18 },
    { number: 65, name: 'الطلاق', nameEn: 'At-Talaq', verses: 12 },
    { number: 66, name: 'التحريم', nameEn: 'At-Tahrim', verses: 12 },
    { number: 67, name: 'الملك', nameEn: 'Al-Mulk', verses: 30 },
    { number: 68, name: 'القلم', nameEn: 'Al-Qalam', verses: 52 },
    { number: 69, name: 'الحاقة', nameEn: 'Al-Haqqah', verses: 52 },
    { number: 70, name: 'المعارج', nameEn: 'Al-Maarij', verses: 44 },
    { number: 71, name: 'نوح', nameEn: 'Nuh', verses: 28 },
    { number: 72, name: 'الجن', nameEn: 'Al-Jinn', verses: 28 },
    { number: 73, name: 'المزمل', nameEn: 'Al-Muzzammil', verses: 20 },
    { number: 74, name: 'المدثر', nameEn: 'Al-Muddaththir', verses: 56 },
    { number: 75, name: 'القيامة', nameEn: 'Al-Qiyamah', verses: 40 },
    { number: 76, name: 'الإنسان', nameEn: 'Al-Insan', verses: 31 },
    { number: 77, name: 'المرسلات', nameEn: 'Al-Mursalat', verses: 50 },
    { number: 78, name: 'النبأ', nameEn: 'An-Naba', verses: 40 },
    { number: 79, name: 'النازعات', nameEn: 'An-Naziat', verses: 46 },
    { number: 80, name: 'عبس', nameEn: 'Abasa', verses: 42 },
    { number: 81, name: 'التكوير', nameEn: 'At-Takwir', verses: 29 },
    { number: 82, name: 'الانفطار', nameEn: 'Al-Infitar', verses: 19 },
    { number: 83, name: 'المطففين', nameEn: 'Al-Mutaffifin', verses: 36 },
    { number: 84, name: 'الانشقاق', nameEn: 'Al-Inshiqaq', verses: 25 },
    { number: 85, name: 'البروج', nameEn: 'Al-Buruj', verses: 22 },
    { number: 86, name: 'الطارق', nameEn: 'At-Tariq', verses: 17 },
    { number: 87, name: 'الأعلى', nameEn: 'Al-Ala', verses: 19 },
    { number: 88, name: 'الغاشية', nameEn: 'Al-Ghashiyah', verses: 26 },
    { number: 89, name: 'الفجر', nameEn: 'Al-Fajr', verses: 30 },
    { number: 90, name: 'البلد', nameEn: 'Al-Balad', verses: 20 },
    { number: 91, name: 'الشمس', nameEn: 'Ash-Shams', verses: 15 },
    { number: 92, name: 'الليل', nameEn: 'Al-Lail', verses: 21 },
    { number: 93, name: 'الضحى', nameEn: 'Ad-Duhaa', verses: 11 },
    { number: 94, name: 'الشرح', nameEn: 'Ash-Sharh', verses: 8 },
    { number: 95, name: 'التين', nameEn: 'At-Tin', verses: 8 },
    { number: 96, name: 'العلق', nameEn: 'Al-Alaq', verses: 19 },
    { number: 97, name: 'القدر', nameEn: 'Al-Qadr', verses: 5 },
    { number: 98, name: 'البينة', nameEn: 'Al-Bayyinah', verses: 8 },
    { number: 99, name: 'الزلزلة', nameEn: 'Az-Zalzalah', verses: 8 },
    { number: 100, name: 'العاديات', nameEn: 'Al-Adiyat', verses: 11 },
    { number: 101, name: 'القارعة', nameEn: 'Al-Qariah', verses: 11 },
    { number: 102, name: 'التكاثر', nameEn: 'At-Takathur', verses: 8 },
    { number: 103, name: 'العصر', nameEn: 'Al-Asr', verses: 3 },
    { number: 104, name: 'الهمزة', nameEn: 'Al-Humazah', verses: 9 },
    { number: 105, name: 'الفيل', nameEn: 'Al-Fil', verses: 5 },
    { number: 106, name: 'قريش', nameEn: 'Quraish', verses: 4 },
    { number: 107, name: 'الماعون', nameEn: 'Al-Maun', verses: 7 },
    { number: 108, name: 'الكوثر', nameEn: 'Al-Kawthar', verses: 3 },
    { number: 109, name: 'الكافرون', nameEn: 'Al-Kafirun', verses: 6 },
    { number: 110, name: 'النصر', nameEn: 'An-Nasr', verses: 3 },
    { number: 111, name: 'المسد', nameEn: 'Al-Masad', verses: 5 },
    { number: 112, name: 'الإخلاص', nameEn: 'Al-Ikhlas', verses: 4 },
    { number: 113, name: 'الفلق', nameEn: 'Al-Falaq', verses: 5 },
    { number: 114, name: 'الناس', nameEn: 'An-Nas', verses: 6 }
];

// Professional Reciters with their API identifiers
const reciters = [
    { id: 'ar.alafasy', name: 'مشاري العفاسي - Mishari Alafasy', nameAr: 'مشاري العفاسي' },
    { id: 'ar.abdulbasitmurattal', name: 'عبد الباسط عبد الصمد - Abdul Basit', nameAr: 'عبد الباسط عبد الصمد' },
    { id: 'ar.minshawi', name: 'محمد صديق المنشاوي - Minshawi', nameAr: 'محمد صديق المنشاوي' },
    { id: 'ar.mahermuaiqly', name: 'ماهر المعيقلي - Maher Al Muaiqly', nameAr: 'ماهر المعيقلي' },
    { id: 'ar.husary', name: 'محمود خليل الحصري - Husary', nameAr: 'محمود خليل الحصري' },
    { id: 'ar.islamsobhi', name: 'إسلام صبحي - Islam Sobhi', nameAr: 'إسلام صبحي' },
    { id: 'ar.abdulsamad', name: 'عبد الباسط - Abdul Samad', nameAr: 'عبد الباسط' },
    { id: 'ar.shaatree', name: 'أبو بكر الشاطري - Shaatree', nameAr: 'أبو بكر الشاطري' }
];

let currentAudio = null;
let currentReciter = 'ar.alafasy';

function initQuran() {
    const surahSelect = document.getElementById('surahSelect');
    const reciterSelect = document.getElementById('reciterSelect');

    // Populate surah dropdown
    surahs.forEach(surah => {
        const option = document.createElement('option');
        option.value = surah.number;
        option.textContent = `${surah.number}. ${surah.name} (${surah.verses} آية)`;
        surahSelect.appendChild(option);
    });

    // Populate reciter dropdown
    reciters.forEach(reciter => {
        const option = document.createElement('option');
        option.value = reciter.id;
        option.textContent = reciter.nameAr;
        reciterSelect.appendChild(option);
    });

    // Handle surah selection
    surahSelect.addEventListener('change', async (e) => {
        const surahNumber = e.target.value;
        if (surahNumber) {
            await loadSurah(surahNumber);
        }
    });

    // Handle reciter selection
    reciterSelect.addEventListener('change', (e) => {
        currentReciter = e.target.value;
        const surahNumber = surahSelect.value;
        if (surahNumber) {
            updateAudioSource(surahNumber);
        }
    });

    // Play button
    document.getElementById('playBtn').addEventListener('click', toggleAudio);

    // Stop button
    document.getElementById('stopBtn').addEventListener('click', stopAudio);
}

async function loadSurah(surahNumber) {
    try {
        // Fetch surah text from AlQuran Cloud API
        const response = await fetch(
            `https://api.alquran.cloud/v1/surah/${surahNumber}/ar.alafasy`
        );
        const data = await response.json();

        if (data.code === 200) {
            const surah = data.data;
            let text = `<h3 style="text-align: center; color: var(--gold); margin-bottom: 2rem;">${surah.name}</h3>`;

            // Add Bismillah for all except Al-Fatihah and At-Tawbah
            if (surahNumber != 1 && surahNumber != 9) {
                text += `<p style="text-align: center; font-size: 2rem; margin-bottom: 2rem;">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>`;
            }

            surah.ayahs.forEach(ayah => {
                text += `<span style="color: var(--text-light);">${ayah.text}</span> <span style="color: var(--gold);">﴿${ayah.numberInSurah}﴾</span> `;
            });

            document.getElementById('quranText').innerHTML = text;

            // Show audio player
            document.getElementById('audioPlayer').style.display = 'flex';

            // Set audio source (using Alafasy recitation)
            if (currentAudio) {
                currentAudio.pause();
            }
            currentAudio = new Audio(`https://cdn.islamic.network/quran/audio/128/ar.alafasy/${surahNumber}.mp3`);
        }
    } catch (error) {
        console.error('Error loading surah:', error);
        document.getElementById('quranText').innerHTML =
            '<p class="placeholder-text">حدث خطأ في تحميل السورة. يرجى المحاولة مرة أخرى.</p>';
    }
}

function toggleAudio() {
    const playBtn = document.getElementById('playBtn');

    if (currentAudio) {
        if (currentAudio.paused) {
            currentAudio.play();
            playBtn.textContent = '⏸️';
        } else {
            currentAudio.pause();
            playBtn.textContent = '▶️';
        }
    }
}

// ===== TASBEEH (DHIKR COUNTER) =====
let tasbeehCount = 0;
let tasbeehGoal = 100;

function initTasbeeh() {
    const tasbeehBtn = document.getElementById('tasbeehBtn');
    const resetBtn = document.getElementById('resetBtn');
    const goalInput = document.getElementById('goalInput');

    tasbeehBtn.addEventListener('click', incrementTasbeeh);
    resetBtn.addEventListener('click', resetTasbeeh);
    goalInput.addEventListener('change', (e) => {
        tasbeehGoal = parseInt(e.target.value) || 100;
        document.getElementById('goalValue').textContent = tasbeehGoal;
        updateTasbeehProgress();
    });

    createBeadsAnimation();
}

function incrementTasbeeh() {
    tasbeehCount++;
    document.getElementById('counterDisplay').textContent = tasbeehCount;
    updateTasbeehProgress();

    // Vibrate at milestones
    if ([33, 66, 99, 100].includes(tasbeehCount % tasbeehGoal)) {
        if (navigator.vibrate) {
            navigator.vibrate(200);
        }
    }

    // Add animation
    const btn = document.getElementById('tasbeehBtn');
    btn.style.transform = 'scale(0.95)';
    setTimeout(() => {
        btn.style.transform = 'scale(1)';
    }, 100);

    // Bead animation
    animateBead();
}

function resetTasbeeh() {
    tasbeehCount = 0;
    document.getElementById('counterDisplay').textContent = tasbeehCount;
    updateTasbeehProgress();
}

function updateTasbeehProgress() {
    const progress = (tasbeehCount / tasbeehGoal) * 100;
    document.getElementById('progressFill').style.width = `${Math.min(progress, 100)}%`;
}

function createBeadsAnimation() {
    const container = document.getElementById('beadsAnimation');
    for (let i = 0; i < 33; i++) {
        const bead = document.createElement('div');
        bead.className = 'bead';
        bead.style.cssText = `
            width: 15px;
            height: 15px;
            border-radius: 50%;
            background: linear-gradient(135deg, var(--gold) 0%, var(--gold-light) 100%);
            position: absolute;
            left: ${(i * 10) % 100}%;
            top: ${Math.sin(i * 0.3) * 30 + 50}%;
            opacity: 0.3;
            transition: all 0.3s ease;
        `;
        container.appendChild(bead);
    }
}

function animateBead() {
    const beads = document.querySelectorAll('.bead');
    const index = tasbeehCount % beads.length;
    if (beads[index]) {
        beads[index].style.opacity = '1';
        beads[index].style.transform = 'scale(1.3)';
        setTimeout(() => {
            beads[index].style.opacity = '0.3';
            beads[index].style.transform = 'scale(1)';
        }, 300);
    }
}

// ===== DUA LIBRARY =====
const duaCategories = {
    morning: [
        { text: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ', translation: 'We have entered a new day and the dominion belongs to Allah' },
        { text: 'اللَّهُمَّ بِكَ أَصْبَحْنَا وَبِكَ أَمْسَيْنَا', translation: 'O Allah, by You we have reached morning and by You we reach evening' }
    ],
    evening: [
        { text: 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ', translation: 'We have entered the evening and the dominion belongs to Allah' },
        { text: 'اللَّهُمَّ بِكَ أَمْسَيْنَا وَبِكَ نُصْبِحُ', translation: 'O Allah, by You we reach evening and by You we will reach morning' }
    ],
    sleep: [
        { text: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا', translation: 'In Your name O Allah, I die and I live' },
        { text: 'اللَّهُمَّ قِنِي عَذَابَكَ يَوْمَ تَبْعَثُ عِبَادَكَ', translation: 'O Allah, protect me from Your punishment on the day You resurrect Your servants' }
    ],
    travel: [
        { text: 'سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا', translation: 'Glory be to Him who has provided this for us' },
        { text: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ فِي سَفَرِي هَذَا الْبِرَّ وَالتَّقْوَى', translation: 'O Allah, I ask You for righteousness and piety in this journey' }
    ]
};

function initDua() {
    const categories = document.querySelectorAll('.category-card');

    categories.forEach(card => {
        card.addEventListener('click', () => {
            const category = card.dataset.category;
            displayDuas(category);
        });
    });
}

function displayDuas(category) {
    const duaList = document.getElementById('duaList');
    const duas = duaCategories[category] || [];

    if (duas.length === 0) {
        duaList.innerHTML = '<p class="placeholder-text">لا توجد أدعية في هذه الفئة</p>';
        return;
    }

    let html = '<div style="padding: 1rem;">';
    duas.forEach((dua, index) => {
        html += `
            <div style="margin-bottom: 2rem; padding: 1.5rem; background: rgba(212, 175, 55, 0.1); border-radius: 15px;">
                <p style="font-family: 'Amiri', serif; font-size: 1.5rem; color: var(--text-light); margin-bottom: 1rem; line-height: 2;">${dua.text}</p>
                <p style="font-size: 1rem; color: rgba(255, 255, 255, 0.7); font-style: italic;">${dua.translation}</p>
                <button onclick="shareDua('${dua.text.replace(/'/g, "\\'")}', '${dua.translation.replace(/'/g, "\\'")}' )" style="margin-top: 1rem; padding: 0.5rem 1.5rem; border-radius: 20px; border: 1px solid var(--gold); background: rgba(212, 175, 55, 0.1); color: var(--gold); cursor: pointer;">مشاركة</button>
            </div>
        `;
    });
    html += '</div>';

    duaList.innerHTML = html;
}

function shareDua(text, translation) {
    if (navigator.share) {
        navigator.share({
            title: 'دعاء من مسلم ليبيا',
            text: `${text}\n\n${translation}`
        });
    } else {
        // Fallback: copy to clipboard
        navigator.clipboard.writeText(`${text}\n\n${translation}`);
        alert('تم نسخ الدعاء!');
    }
}

// ===== QIBLA COMPASS =====
let qiblaDirection = null;

function initQibla() {
    document.getElementById('calibrateBtn').addEventListener('click', startQiblaCompass);

    // Auto-start if device has compass
    if (window.DeviceOrientationEvent) {
        startQiblaCompass();
    }
}

function startQiblaCompass() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(position => {
            const { latitude, longitude } = position.coords;
            qiblaDirection = calculateQiblaDirection(latitude, longitude);

            if (window.DeviceOrientationEvent) {
                window.addEventListener('deviceorientation', updateCompass);
            } else {
                alert('جهازك لا يدعم البوصلة');
            }
        });
    }
}

function calculateQiblaDirection(lat, lon) {
    // Kaaba coordinates
    const kaabaLat = 21.4225;
    const kaabaLon = 39.8262;

    const dLon = (kaabaLon - lon) * Math.PI / 180;
    const lat1 = lat * Math.PI / 180;
    const lat2 = kaabaLat * Math.PI / 180;

    const y = Math.sin(dLon) * Math.cos(lat2);
    const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);

    let bearing = Math.atan2(y, x) * 180 / Math.PI;
    bearing = (bearing + 360) % 360;

    return bearing;
}

function updateCompass(event) {
    if (qiblaDirection === null) return;

    const heading = event.alpha || event.webkitCompassHeading || 0;
    const rotation = qiblaDirection - heading;

    const compass = document.getElementById('compassCircle');
    compass.style.transform = `rotate(${rotation}deg)`;

    document.getElementById('directionText').textContent = `${Math.round(qiblaDirection)}°`;
}

// ===== AI CHATBOT =====
function initChatbot() {
    const sendBtn = document.getElementById('sendBtn');
    const chatInput = document.getElementById('chatInput');

    sendBtn.addEventListener('click', sendMessage);
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });
}

async function sendMessage() {
    const input = document.getElementById('chatInput');
    const message = input.value.trim();

    if (!message) return;

    // Add user message
    addChatMessage(message, 'user');
    input.value = '';

    // Simulate AI response (would use Gemini API in production)
    setTimeout(() => {
        const responses = [
            'وعليكم السلام ورحمة الله وبركاته. كيف يمكنني مساعدتك؟',
            'الصلاة هي عماد الدين. هل تريد معرفة المزيد عن أوقات الصلاة؟',
            'قال الله تعالى: "إِنَّ اللَّهَ مَعَ الصَّابِرِينَ"',
            'أستغفر الله العظيم وأتوب إليه. كيف يمكنني خدمتك؟'
        ];
        const response = responses[Math.floor(Math.random() * responses.length)];
        addChatMessage(response, 'bot');
    }, 1000);
}

function addChatMessage(text, type) {
    const messagesContainer = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = type === 'user' ? 'user-message' : 'bot-message';
    messageDiv.textContent = text;
    messagesContainer.appendChild(messageDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// ===== THEME TOGGLE =====
function initTheme() {
    const themeBtn = document.getElementById('themeToggle');
    let isDark = true;

    themeBtn.addEventListener('click', () => {
        isDark = !isDark;
        document.body.setAttribute('data-theme', isDark ? 'dark' : 'light');
        themeBtn.querySelector('span').textContent = isDark ? '🌙' : '☀️';
    });
}

// ===== LANGUAGE TOGGLE =====
let isArabic = true;

function initLanguage() {
    const langBtn = document.getElementById('langToggle');

    langBtn.addEventListener('click', () => {
        isArabic = !isArabic;
        langBtn.querySelector('span').textContent = isArabic ? 'EN' : 'AR';
        document.documentElement.setAttribute('lang', isArabic ? 'ar' : 'en');
        document.documentElement.setAttribute('dir', isArabic ? 'rtl' : 'ltr');

        // Would update all text content here in production
    });
}

// ===== SERVICE WORKER (PWA) =====
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js')
        .then(reg => console.log('Service Worker registered'))
        .catch(err => console.log('Service Worker registration failed'));
}
