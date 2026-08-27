import { Song, Artist, Album, GenreCategory } from '../types/music';

export const MOCK_GENRES: GenreCategory[] = [
  { id: 'all', name: 'All Music', nameHindi: 'सभी संगीत', color: 'from-sky-600 to-blue-900', icon: 'Sparkles', songCount: 0 },
  { id: 'new-releases', name: 'New Releases', nameHindi: 'नए गाने', color: 'from-emerald-600 to-teal-950', icon: 'Sparkles', songCount: 0 },
  { id: 'trending', name: 'Trending Hindi Hits', nameHindi: 'ट्रेंडिंग गाने', color: 'from-amber-600 to-orange-950', icon: 'Flame', songCount: 0 },
  { id: 'bollywood', name: 'Bollywood', nameHindi: 'बॉलीवुड रोमांस', color: 'from-rose-600 to-red-950', icon: 'Heart', songCount: 0 },
  { id: 'sufi', name: 'Sufi & Soulful', nameHindi: 'सूफ़ी और रूहानी', color: 'from-yellow-600 to-amber-950', icon: 'Flame', songCount: 0 },
  { id: 'party', name: 'Bollywood Dance & Party', nameHindi: 'पार्टी और जश्न', color: 'from-fuchsia-600 to-pink-950', icon: 'PartyPopper', songCount: 0 },
  { id: 'retro', name: '90s & Golden Classics', nameHindi: 'सदाबहार 90s क्लासिक्स', color: 'from-purple-600 to-indigo-950', icon: 'Disc', songCount: 0 },
  { id: 'indie', name: 'Hindi Indie & Acoustic', nameHindi: 'इंडी और गिटार', color: 'from-cyan-600 to-slate-900', icon: 'Music', songCount: 0 },
  { id: 'lofi', name: 'Hindi Lo-Fi Chill', nameHindi: 'धीमी सुकून भरी रात', color: 'from-violet-600 to-purple-950', icon: 'Headphones', songCount: 0 },
];

/**
 * Empty catalog for initial launch - no fake/sample songs.
 * Playable songs are discovered dynamically via real search/API.
 */
export const MOCK_SONGS: Song[] = [];

export const MOCK_ARTISTS: Artist[] = [
  {
    id: 'artist-1',
    name: 'Arijit Singh',
    nameHindi: 'अरिजीत सिंह',
    image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80',
    accentColor: '#f97316',
    monthlyListeners: '42.8M',
    topSongIds: [],
    albumIds: ['album-1', 'album-2', 'album-5', 'album-8'],
    genre: 'Bollywood Romance & Soul',
    bio: 'India’s most celebrated romantic playback vocalist and multi-award winner known for soulful melodies.'
  },
  {
    id: 'artist-2',
    name: 'Shreya Ghoshal',
    nameHindi: 'श्रेया घोषाल',
    image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=500&auto=format&fit=crop&q=80',
    accentColor: '#ec4899',
    monthlyListeners: '31.2M',
    topSongIds: [],
    albumIds: ['album-14'],
    genre: 'Classical & Bollywood Melodies',
    bio: 'Five-time National Film Award-winning vocalist renowned for exquisite vocal purity and classical mastery.'
  },
  {
    id: 'artist-3',
    name: 'A.R. Rahman',
    nameHindi: 'ए. आर. रहमान',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500&auto=format&fit=crop&q=80',
    accentColor: '#d97706',
    monthlyListeners: '27.6M',
    topSongIds: [],
    albumIds: ['album-4', 'album-6'],
    genre: 'World Music, Sufi & Cinematic',
    bio: 'Oscar & Grammy-winning maestro, transforming Indian film score compositions for global audiences.'
  },
  {
    id: 'artist-4',
    name: 'Mohit Chauhan',
    nameHindi: 'मोहित चौहान',
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=500&auto=format&fit=crop&q=80',
    accentColor: '#0284c7',
    monthlyListeners: '14.9M',
    topSongIds: [],
    albumIds: ['album-4', 'album-11'],
    genre: 'Sufi, Folk & Acoustic',
    bio: 'Distinctive earthy voice and legendary rock ballad singer behind landmark soundtracks like Rockstar.'
  },
  {
    id: 'artist-5',
    name: 'Jubin Nautiyal',
    nameHindi: 'जुबिन नौटियाल',
    image: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=500&auto=format&fit=crop&q=80',
    accentColor: '#0ea5e9',
    monthlyListeners: '22.4M',
    topSongIds: [],
    albumIds: ['album-3'],
    genre: 'Bollywood Romance & Ballads',
    bio: 'Contemporary chart-topping romantic playback artist celebrated for heartwarming ballads.'
  },
  {
    id: 'artist-6',
    name: 'Alka Yagnik',
    nameHindi: 'अलका याग्निक',
    image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=500&auto=format&fit=crop&q=80',
    accentColor: '#8b5cf6',
    monthlyListeners: '28.9M',
    topSongIds: [],
    albumIds: ['album-6'],
    genre: '90s Golden Era & Timeless',
    bio: 'The voice of an era, holding global records for billions of YouTube streams across generations.'
  },
  {
    id: 'artist-8',
    name: 'Prateek Kuhad',
    nameHindi: 'प्रतीक कुहाड़',
    image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=500&auto=format&fit=crop&q=80',
    accentColor: '#84cc16',
    monthlyListeners: '6.4M',
    topSongIds: [],
    albumIds: ['album-12'],
    genre: 'Hindi Indie & Acoustic Folk',
    bio: 'Pioneering singer-songwriter spearheading the modern indie acoustic movement across India.'
  }
];

export const MOCK_ALBUMS: Album[] = [
  {
    id: 'album-1',
    title: 'Brahmāstra: Part One',
    titleHindi: 'ब्रह्मास्त्र: भाग एक',
    artist: 'Pritam, Amitabh Bhattacharya',
    artistId: 'artist-1',
    year: 2022,
    artwork: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=600&auto=format&fit=crop&q=80',
    accentColor: '#f97316',
    songIds: [],
    genre: 'Bollywood Romance & Epic',
    totalTracks: 6,
    description: 'The monumental soundtrack composed by Pritam featuring Kesariya, Deva Deva, and Rasiya.'
  },
  {
    id: 'album-2',
    title: 'Aashiqui 2',
    titleHindi: 'आशिकी २',
    artist: 'Mithoon, Ankit Tiwari, Jeet Gannguli',
    artistId: 'artist-1',
    year: 2013,
    artwork: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&auto=format&fit=crop&q=80',
    accentColor: '#dc2626',
    songIds: [],
    genre: 'Bollywood Romance',
    totalTracks: 11,
    description: 'The quintessential romantic album that defined a generation with timeless heart-wrenching tracks.'
  },
  {
    id: 'album-4',
    title: 'Rockstar',
    titleHindi: 'रॉकस्टार',
    artist: 'A.R. Rahman, Irshad Kamil',
    artistId: 'artist-3',
    year: 2011,
    artwork: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&auto=format&fit=crop&q=80',
    accentColor: '#d97706',
    songIds: [],
    genre: 'Sufi & Rock Masterpiece',
    totalTracks: 14,
    description: 'Masterpiece collaboration between A.R. Rahman and Mohit Chauhan spanning Sufi mysticism and rock.'
  },
  {
    id: 'album-3',
    title: 'Shershaah',
    titleHindi: 'शेरशाह',
    artist: 'Tanishk Bagchi, Jasleen Royal',
    artistId: 'artist-5',
    year: 2021,
    artwork: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=600&auto=format&fit=crop&q=80',
    accentColor: '#0ea5e9',
    songIds: [],
    genre: 'Bollywood Romance & Patriotic',
    totalTracks: 7,
    description: 'Soulful and melodious collection topped by Raataan Lambiyan and Ranjha.'
  },
  {
    id: 'album-10',
    title: 'Yeh Jawaani Hai Deewani',
    titleHindi: 'ये जवानी है दीवानी',
    artist: 'Pritam, Amitabh Bhattacharya',
    artistId: 'artist-1',
    year: 2013,
    artwork: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=600&auto=format&fit=crop&q=80',
    accentColor: '#f59e0b',
    songIds: [],
    genre: 'Bollywood Youth & Energy',
    totalTracks: 8,
    description: 'The definitive youth anthem album packed with celebrations, wanderlust, and heartfelt farewells.'
  },
  {
    id: 'album-6',
    title: 'Tamasha',
    titleHindi: 'तमाशा',
    artist: 'A.R. Rahman, Irshad Kamil',
    artistId: 'artist-3',
    year: 2015,
    artwork: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=600&auto=format&fit=crop&q=80',
    accentColor: '#ec4899',
    songIds: [],
    genre: 'Eclectic & Emotional',
    totalTracks: 9,
    description: 'An evocative musical journey exploring love, nostalgia, and personal identity.'
  },
  {
    id: 'album-5',
    title: 'Bhediya',
    titleHindi: 'भेड़िया',
    artist: 'Sachin-Jigar, Amitabh Bhattacharya',
    artistId: 'artist-1',
    year: 2022,
    artwork: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=600&auto=format&fit=crop&q=80',
    accentColor: '#8b5cf6',
    songIds: [],
    genre: 'Romantic Melody & Beats',
    totalTracks: 6,
    description: 'Fresh jungle romantic melodies composed by Sachin-Jigar featuring Apna Bana Le.'
  },
  {
    id: 'album-14',
    title: 'Bajirao Mastani',
    titleHindi: 'बाजीराव मस्तानी',
    artist: 'Sanjay Leela Bhansali',
    artistId: 'artist-2',
    year: 2015,
    artwork: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600&auto=format&fit=crop&q=80',
    accentColor: '#fbbf24',
    songIds: [],
    genre: 'Classical & Royal Opulence',
    totalTracks: 10,
    description: 'Grand classical orchestrations showcasing the golden pinnacle of Indian traditional rhythms.'
  }
];
