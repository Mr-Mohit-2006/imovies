require('dotenv').config();

const { connectDB, disconnectDB } = require('../config/db');
const User = require('../models/User');
const Movie = require('../models/Movie');
const Theater = require('../models/Theater');
const Showtime = require('../models/Showtime');
const Booking = require('../models/Booking');

function formatDateLocal(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getMoviesData() {
  const now = new Date();
  const daysAgo = (n) => new Date(now.getTime() - n * 24 * 60 * 60 * 1000);
  const daysAhead = (n) => new Date(now.getTime() + n * 24 * 60 * 60 * 1000);

  return [
    {
      title: 'Stellar Drift',
      slug: 'stellar-drift',
      tagline: 'Beyond the edge of orbit, hope travels alone.',
      description:
        'When a solar anomaly fractures Earth’s outer relay station, mission specialist Maya Lin is cast adrift above an uncharted ocean world. With only an aging AI companion and fading thrusters, she must chart a course through a volatile golden nebula to warn humanity before the next flare hits.',
      genres: ['Sci-Fi', 'Adventure', 'Drama'],
      language: 'English',
      durationMins: 148,
      rating: 8.9,
      votesCount: 18420,
      ageRating: 'PG-13',
      releaseDate: daysAgo(12),
      posterUrl: '/images/stellar-drift.jpg',
      backdropUrl: '/images/stellar-drift.jpg',
      trailerUrl: 'https://www.youtube.com/embed/zSWdZVtXT7E',
      director: 'Elena Vance',
      cast: [
        { name: 'Rina Sato', role: 'Cmdr. Maya Lin' },
        { name: 'Marcus Hale', role: 'Flight Director Cole' },
        { name: 'Priya Nair', role: 'Dr. Kavita Rao' },
        { name: 'Owen Brooks', role: 'Kestrel AI (Voice)' }
      ],
      formats: ['IMAX', '3D', '2D'],
      status: 'now_showing',
      featured: true
    },
    {
      title: 'Crimson Monsoon',
      slug: 'crimson-monsoon',
      tagline: 'Every secret drowns when the rain begins.',
      description:
        'During Mumbai’s fiercest monsoon in forty years, a suspended crime branch inspector follows a trail of vanished witnesses from flooded dockyards to glittering penthouses. Armed with a single flare and forty-eight hours before the case is buried, he uncovers a syndicate hiding behind the storm.',
      genres: ['Action', 'Thriller', 'Crime'],
      language: 'Hindi',
      durationMins: 136,
      rating: 8.6,
      votesCount: 24310,
      ageRating: 'UA',
      releaseDate: daysAgo(6),
      posterUrl: '/images/crimson-monsoon.jpg',
      backdropUrl: '/images/crimson-monsoon.jpg',
      trailerUrl: 'https://www.youtube.com/embed/EXeTwQWrcwY',
      director: 'Arjun Deshmukh',
      cast: [
        { name: 'Kabir Mehta', role: 'Inspector Dev Kulkarni' },
        { name: 'Ananya Verma', role: 'Meera Joshi' },
        { name: 'Vikram Seth', role: 'Raghav Oberoi' },
        { name: 'Zoya Khan', role: 'ACP Farah Siddiqui' }
      ],
      formats: ['2D', 'IMAX'],
      status: 'now_showing',
      featured: true
    },
    {
      title: 'Iron Meridian',
      slug: 'iron-meridian',
      tagline: 'One track. One shot. Zero stops.',
      description:
        'Across a sun-scorched continental canyon, an armored mag-rail convoy carries the last clean-water reactor to the coastal frontier. When mercenaries hijack the steel viaduct ahead, a reluctant engineer and a rogue guard must fight car-by-car at 250 km/h before the desert storm closes in.',
      genres: ['Action', 'Sci-Fi', 'Thriller'],
      language: 'English',
      durationMins: 129,
      rating: 8.3,
      votesCount: 15890,
      ageRating: 'UA',
      releaseDate: daysAgo(18),
      posterUrl: '/images/iron-meridian.jpg',
      backdropUrl: '/images/iron-meridian.jpg',
      trailerUrl: 'https://www.youtube.com/embed/hEJnMQG9ev8',
      director: 'Devon Cross',
      cast: [
        { name: 'Lucas Thorne', role: 'Jack Mercer' },
        { name: 'Tessa Morales', role: 'Sera Diaz' },
        { name: 'Idris Boateng', role: 'Captain Okafor' },
        { name: 'Nadia Volkov', role: 'Kira Vance' }
      ],
      formats: ['IMAX', '4DX', '2D'],
      status: 'now_showing',
      featured: true
    },
    {
      title: 'Velvet Echoes',
      slug: 'velvet-echoes',
      tagline: 'Some melodies are meant to be remembered twice.',
      description:
        'In a candlelit 1960s jazz lounge, a gifted violinist and a quiet session pianist compose a single haunting ballad on the night the club is set to close forever. Decades later, a rediscovered vinyl pressing pulls their story back into the spotlight.',
      genres: ['Drama', 'Romance', 'Music'],
      language: 'English',
      durationMins: 124,
      rating: 8.7,
      votesCount: 9420,
      ageRating: 'PG-13',
      releaseDate: daysAgo(9),
      posterUrl: '/images/velvet-echoes.jpg',
      backdropUrl: '/images/velvet-echoes.jpg',
      trailerUrl: 'https://www.youtube.com/embed/0pdqf4P9MB8',
      director: 'Clara Laurent',
      cast: [
        { name: 'Sofia Bellini', role: 'Nora Moretti' },
        { name: 'Daniel Cho', role: 'Arthur Kim' },
        { name: 'Miles Harper', role: 'Louie Hayes' },
        { name: 'Hannah Gray', role: 'Claire Bennett' }
      ],
      formats: ['2D'],
      status: 'now_showing',
      featured: false
    },
    {
      title: 'Whispering Pines',
      slug: 'whispering-pines',
      tagline: 'Never follow the light after dusk.',
      description:
        'An acoustic archivist travels to a mist-choked mountain reserve to record disappearing forest wildlife. Instead, her microphones capture a voice repeating distress calls from a wooden watchtower burned down twenty years ago.',
      genres: ['Mystery', 'Thriller', 'Horror'],
      language: 'English',
      durationMins: 112,
      rating: 7.9,
      votesCount: 11230,
      ageRating: 'A',
      releaseDate: daysAgo(15),
      posterUrl: '/images/whispering-pines.jpg',
      backdropUrl: '/images/whispering-pines.jpg',
      trailerUrl: 'https://www.youtube.com/embed/1Vnghdsjmd0',
      director: 'Henrik Solberg',
      cast: [
        { name: 'Freya Lind', role: 'Astrid Holm' },
        { name: 'Caleb Grant', role: 'Ranger Miller' },
        { name: 'Nora Patel', role: 'Dr. Leena Sen' }
      ],
      formats: ['2D'],
      status: 'now_showing',
      featured: false
    },
    {
      title: 'Golden Horizon',
      slug: 'golden-horizon',
      tagline: 'Adventure waits above the clouds.',
      description:
        'When young mapmaker Milo befriends a spirited golden fox, the pair stow away aboard a skyward airship in search of a legendary floating archipelago. Along the way, they discover that home is found with the companions who brave the winds beside you.',
      genres: ['Animation', 'Adventure', 'Family'],
      language: 'English',
      durationMins: 108,
      rating: 9.1,
      votesCount: 21540,
      ageRating: 'U',
      releaseDate: daysAgo(4),
      posterUrl: '/images/golden-horizon.jpg',
      backdropUrl: '/images/golden-horizon.jpg',
      trailerUrl: 'https://www.youtube.com/embed/ByXuk9QqQkk',
      director: 'Kenji Takahashi',
      cast: [
        { name: 'Leo Carter', role: 'Milo (Voice)' },
        { name: 'Maya Kapoor', role: 'Pip the Fox (Voice)' },
        { name: 'Arthur Reed', role: 'Captain Barnaby (Voice)' }
      ],
      formats: ['3D', '2D'],
      status: 'now_showing',
      featured: false
    },
    {
      title: 'Neon Requiem',
      slug: 'neon-requiem',
      tagline: 'In a city of holograms, truth is contraband.',
      description:
        'In 2089, memory couriers trade encrypted thoughts across rain-slicked skybridges. When a retired detective receives a dying synthetic’s final recollection, he becomes the prime suspect in a murder that has not happened yet.',
      genres: ['Sci-Fi', 'Crime', 'Thriller'],
      language: 'English',
      durationMins: 141,
      rating: 8.8,
      votesCount: 6150,
      ageRating: 'UA',
      releaseDate: daysAhead(14),
      posterUrl: '/images/neon-requiem.jpg',
      backdropUrl: '/images/neon-requiem.jpg',
      trailerUrl: 'https://www.youtube.com/embed/gCcx85zbxz4',
      director: 'Soren Akira',
      cast: [
        { name: 'Jude Mercer', role: 'Vance Kade' },
        { name: 'Yuki Tanaka', role: 'Echo-9' },
        { name: 'Rhea Sharma', role: 'Director Solis' }
      ],
      formats: ['IMAX', '3D', '2D'],
      status: 'coming_soon',
      featured: false
    },
    {
      title: 'Last Symphony',
      slug: 'last-symphony',
      tagline: 'One final bow. One timeless note.',
      description:
        'Set inside a grand nineteenth-century European opera house, an aging conductor races against failing hearing to unite rival musicians for a historic benefit performance that will save their conservatory from demolition.',
      genres: ['Drama', 'Music', 'Biography'],
      language: 'English',
      durationMins: 132,
      rating: 8.5,
      votesCount: 3890,
      ageRating: 'PG',
      releaseDate: daysAhead(24),
      posterUrl: '/images/last-symphony.jpg',
      backdropUrl: '/images/last-symphony.jpg',
      trailerUrl: 'https://www.youtube.com/embed/7d_jQycdQGo',
      director: 'Mateo Conti',
      cast: [
        { name: 'Victor Moreau', role: 'Maestro Laurent' },
        { name: 'Amelie Novak', role: 'Clara Weiss' },
        { name: 'Julian Park', role: 'Tomasz Zielinski' }
      ],
      formats: ['2D'],
      status: 'coming_soon',
      featured: false
    }
  ];
}

const THEATERS_DATA = [
  {
    name: 'IMovies Grand IMAX',
    city: 'Mumbai',
    address: 'Level 4, Crescent Mall, Bandra West, Mumbai 400050',
    amenities: ['IMAX Laser', 'Dolby Atmos', 'Recliner Seats', 'Gourmet Cafe', 'Valet Parking'],
    screens: [
      { name: 'Audi 1 - IMAX', format: 'IMAX', rows: 8, cols: 12 },
      { name: 'Audi 2 - Luxe', format: '2D', rows: 8, cols: 12 },
      { name: 'Audi 3 - 3D', format: '3D', rows: 7, cols: 10 }
    ]
  },
  {
    name: 'IMovies Orion Cineplex',
    city: 'Bengaluru',
    address: 'MG Road Promenade, Indiranagar, Bengaluru 560038',
    amenities: ['4DX Motion', 'Dolby Atmos', 'Food Court', 'EV Charging'],
    screens: [
      { name: 'Screen 1 - Atmos', format: '2D', rows: 8, cols: 12 },
      { name: 'Screen 2 - 4DX', format: '4DX', rows: 7, cols: 10 }
    ]
  },
  {
    name: 'IMovies Royale Arena',
    city: 'New Delhi',
    address: 'Select Galleria, Saket District Centre, New Delhi 110017',
    amenities: ['Dolby Atmos', 'VIP Lounge', 'Wheelchair Access', 'Parking'],
    screens: [
      { name: 'Hall A - Gold', format: 'IMAX', rows: 8, cols: 12 },
      { name: 'Hall B - Classic', format: '2D', rows: 8, cols: 10 }
    ]
  }
];

function buildSampleBookedSeats(seedOffset) {
  const presets = [
    ['D5', 'D6', 'D7', 'E5', 'E6', 'G3', 'G4'],
    ['C4', 'C5', 'E7', 'E8', 'F4', 'F5', 'H9', 'H10'],
    ['B6', 'B7', 'D3', 'D4', 'E9', 'E10'],
    ['A5', 'A6', 'C7', 'C8', 'F6', 'F7', 'F8', 'G8', 'G9'],
    ['D6', 'D7', 'D8', 'E4', 'E5', 'H2', 'H3']
  ];
  return presets[seedOffset % presets.length];
}

async function seedDatabase() {
  console.log('Seeding IMovies database...');

  // Demo users (create only if missing to preserve existing accounts)
  let adminUser = await User.findOne({ email: 'admin@imovies.com' });
  if (!adminUser) {
    adminUser = await User.create({
      name: 'IMovies Admin',
      email: 'admin@imovies.com',
      password: 'Admin@123',
      phone: '+91 98765 00001',
      preferredCity: 'Mumbai',
      role: 'admin'
    });
  }

  let demoUser = await User.findOne({ email: 'demo@imovies.com' });
  if (!demoUser) {
    demoUser = await User.create({
      name: 'Aarav Sharma',
      email: 'demo@imovies.com',
      password: 'Demo@123',
      phone: '+91 98765 43210',
      preferredCity: 'Mumbai',
      role: 'user'
    });
  }

  // Replace catalog collections cleanly
  await Promise.all([
    Booking.deleteMany({}),
    Showtime.deleteMany({}),
    Theater.deleteMany({}),
    Movie.deleteMany({})
  ]);

  const movies = await Movie.insertMany(getMoviesData());
  const theaters = await Theater.insertMany(THEATERS_DATA);

  const nowShowing = movies.filter((m) => m.status === 'now_showing');
  const timeslots = ['10:30', '13:45', '17:00', '20:15', '22:45'];
  const showtimesToInsert = [];

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let seedCounter = 0;
  for (let dayOffset = 0; dayOffset < 5; dayOffset += 1) {
    const dayDate = new Date(today.getTime() + dayOffset * 24 * 60 * 60 * 1000);
    const dateStr = formatDateLocal(dayDate);

    for (const theater of theaters) {
      for (let mIdx = 0; mIdx < nowShowing.length; mIdx += 1) {
        const movie = nowShowing[mIdx];
        const screen = theater.screens[mIdx % theater.screens.length];
        // Pick 2-3 showtimes per movie per theater per day
        const pickedSlots = [
          timeslots[(mIdx + dayOffset) % timeslots.length],
          timeslots[(mIdx + dayOffset + 2) % timeslots.length]
        ];
        if (mIdx < 3) {
          pickedSlots.push(timeslots[(mIdx + dayOffset + 4) % timeslots.length]);
        }

        const uniqueSlots = [...new Set(pickedSlots)].sort();
        for (const time of uniqueSlots) {
          const startTime = new Date(`${dateStr}T${time}:00`);
          const isPremium = screen.format === 'IMAX' || screen.format === '4DX';
          const tierPricing = isPremium
            ? { silver: 280, gold: 420, vip: 620 }
            : { silver: 190, gold: 290, vip: 440 };

          showtimesToInsert.push({
            movie: movie._id,
            theater: theater._id,
            screenName: screen.name,
            format: movie.formats.includes(screen.format) ? screen.format : movie.formats[0] || '2D',
            language: movie.language,
            date: dateStr,
            time,
            startTime,
            rows: screen.rows,
            cols: screen.cols,
            tierPricing,
            bookedSeats: buildSampleBookedSeats(seedCounter)
          });
          seedCounter += 1;
        }
      }
    }
  }

  const showtimes = await Showtime.insertMany(showtimesToInsert);

  // Create one realistic sample confirmed booking for the demo user
  const sampleShowtime = showtimes[0];
  if (sampleShowtime) {
    const sampleSeats = [
      { seatId: 'D5', tier: 'gold', price: sampleShowtime.tierPricing.gold },
      { seatId: 'D6', tier: 'gold', price: sampleShowtime.tierPricing.gold }
    ];
    const subtotal = sampleSeats.reduce((s, x) => s + x.price, 0);
    const convenienceFee = Math.round(subtotal * 0.08);
    await Booking.create({
      bookingCode: 'IMV-DEMO25',
      user: demoUser._id,
      showtime: sampleShowtime._id,
      movie: sampleShowtime.movie,
      theater: sampleShowtime.theater,
      screenName: sampleShowtime.screenName,
      format: sampleShowtime.format,
      language: sampleShowtime.language,
      showDate: sampleShowtime.date,
      showTime: sampleShowtime.time,
      seats: sampleSeats,
      subtotal,
      convenienceFee,
      totalAmount: subtotal + convenienceFee,
      paymentMethod: 'upi',
      paymentStatus: 'paid',
      status: 'confirmed'
    });
  }

  console.log(`Seed complete: ${movies.length} movies, ${theaters.length} theaters, ${showtimes.length} showtimes.`);
  console.log('Demo User:  demo@imovies.com / Demo@123');
  console.log('Admin User: admin@imovies.com / Admin@123');
}

async function seedIfEmpty() {
  const movieCount = await Movie.countDocuments();
  if (movieCount === 0) {
    await seedDatabase();
  }
}

if (require.main === module) {
  (async () => {
    try {
      await connectDB();
      await seedDatabase();
      await disconnectDB();
      process.exit(0);
    } catch (err) {
      console.error('Seed failed:', err.message);
      await disconnectDB();
      process.exit(1);
    }
  })();
}

module.exports = { seedDatabase, seedIfEmpty };
