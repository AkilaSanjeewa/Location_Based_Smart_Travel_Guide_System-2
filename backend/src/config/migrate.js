const { query } = require('./database');

const migrate = async () => {
  console.log('🔄 Running database migrations...');

  // Users table
  await query(`
    CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name VARCHAR(100) NOT NULL,
      email VARCHAR(150) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      avatar_url TEXT,
      role VARCHAR(20) DEFAULT 'traveler' CHECK (role IN ('traveler', 'guide', 'admin')),
      preferences JSONB DEFAULT '{}',
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);

  // Destinations table
  await query(`
    CREATE TABLE IF NOT EXISTS destinations (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name VARCHAR(200) NOT NULL,
      slug VARCHAR(200) UNIQUE NOT NULL,
      country VARCHAR(100) NOT NULL,
      region VARCHAR(100),
      description TEXT,
      short_description VARCHAR(500),
      category VARCHAR(50) CHECK (category IN ('beach', 'mountain', 'city', 'cultural', 'wildlife', 'adventure', 'heritage', 'nature')),
      image_url TEXT,
      gallery_urls JSONB DEFAULT '[]',
      latitude DECIMAL(10, 8),
      longitude DECIMAL(11, 8),
      average_rating DECIMAL(3, 2) DEFAULT 0,
      total_reviews INT DEFAULT 0,
      best_season VARCHAR(100),
      entry_fee DECIMAL(10, 2) DEFAULT 0,
      currency VARCHAR(10) DEFAULT 'USD',
      tags JSONB DEFAULT '[]',
      highlights JSONB DEFAULT '[]',
      is_featured BOOLEAN DEFAULT false,
      is_active BOOLEAN DEFAULT true,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);

  // Trips (Itineraries) table
  await query(`
    CREATE TABLE IF NOT EXISTS trips (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID REFERENCES users(id) ON DELETE CASCADE,
      title VARCHAR(200) NOT NULL,
      description TEXT,
      start_date DATE NOT NULL,
      end_date DATE NOT NULL,
      status VARCHAR(30) DEFAULT 'planning' CHECK (status IN ('planning', 'booked', 'ongoing', 'completed', 'cancelled')),
      total_budget DECIMAL(12, 2) DEFAULT 0,
      currency VARCHAR(10) DEFAULT 'USD',
      destinations JSONB DEFAULT '[]',
      itinerary JSONB DEFAULT '[]',
      notes TEXT,
      is_public BOOLEAN DEFAULT false,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);

  // Reviews table
  await query(`
    CREATE TABLE IF NOT EXISTS reviews (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID REFERENCES users(id) ON DELETE CASCADE,
      destination_id UUID REFERENCES destinations(id) ON DELETE CASCADE,
      rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
      title VARCHAR(200),
      content TEXT NOT NULL,
      images JSONB DEFAULT '[]',
      helpful_votes INT DEFAULT 0,
      visit_date DATE,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE(user_id, destination_id)
    );
  `);

  // Bookmarks table
  await query(`
    CREATE TABLE IF NOT EXISTS bookmarks (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID REFERENCES users(id) ON DELETE CASCADE,
      destination_id UUID REFERENCES destinations(id) ON DELETE CASCADE,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE(user_id, destination_id)
    );
  `);

  // Bookings table
  await query(`
    CREATE TABLE IF NOT EXISTS bookings (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID REFERENCES users(id) ON DELETE CASCADE,
      destination_id UUID REFERENCES destinations(id) ON DELETE CASCADE,
      trip_id UUID REFERENCES trips(id) ON DELETE SET NULL,
      check_in DATE NOT NULL,
      check_out DATE NOT NULL,
      travelers INT DEFAULT 1,
      total_cost DECIMAL(12, 2),
      currency VARCHAR(10) DEFAULT 'USD',
      status VARCHAR(30) DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')),
      notes TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);

  // AI Recommendations table
  await query(`
    CREATE TABLE IF NOT EXISTS ai_recommendations (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID REFERENCES users(id) ON DELETE CASCADE,
      destination_ids JSONB DEFAULT '[]',
      reason TEXT,
      score DECIMAL(5, 4),
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);

  // Indexes for performance
  await query(`CREATE INDEX IF NOT EXISTS idx_destinations_category ON destinations(category);`);
  await query(`CREATE INDEX IF NOT EXISTS idx_destinations_country ON destinations(country);`);
  await query(`CREATE INDEX IF NOT EXISTS idx_destinations_featured ON destinations(is_featured);`);
  await query(`CREATE INDEX IF NOT EXISTS idx_reviews_destination ON reviews(destination_id);`);
  await query(`CREATE INDEX IF NOT EXISTS idx_reviews_user ON reviews(user_id);`);
  await query(`CREATE INDEX IF NOT EXISTS idx_trips_user ON trips(user_id);`);
  await query(`CREATE INDEX IF NOT EXISTS idx_bookmarks_user ON bookmarks(user_id);`);
  await query(`CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings(user_id);`);

  console.log('✅ All migrations completed successfully!');
};

module.exports = { migrate };
