const { query } = require('../config/database');

/**
 * Smart AI-like functions for tourism domain
 * Uses rule-based scoring algorithms for smart recommendations
 */

/**
 * GET /api/smart/recommendations - Personalized destination recommendations
 * Based on: user's past bookmarks, trip history, category preferences
 */
const getRecommendations = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { limit = 6 } = req.query;

    let recommendations;

    if (userId) {
      // Fetch user's bookmarked categories
      const prefResult = await query(
        `SELECT d.category, COUNT(*) as cnt
         FROM bookmarks b
         JOIN destinations d ON d.id = b.destination_id
         WHERE b.user_id = $1
         GROUP BY d.category ORDER BY cnt DESC LIMIT 3`,
        [userId]
      );

      const preferredCategories = prefResult.rows.map((r) => r.category);

      if (preferredCategories.length > 0) {
        // Score destinations by preference match + rating
        const result = await query(
          `SELECT d.*,
            CASE WHEN d.category = ANY($1::text[]) THEN 2 ELSE 0 END as pref_score
           FROM destinations d
           WHERE d.is_active = true
             AND d.id NOT IN (SELECT destination_id FROM bookmarks WHERE user_id = $2)
           ORDER BY (pref_score + d.average_rating) DESC
           LIMIT $3`,
          [preferredCategories, userId, limit]
        );
        recommendations = result.rows;
      }
    }

    // Fallback: top-rated featured destinations
    if (!recommendations || recommendations.length === 0) {
      const result = await query(
        `SELECT * FROM destinations
         WHERE is_active = true AND is_featured = true
         ORDER BY average_rating DESC, total_reviews DESC
         LIMIT $1`,
        [limit]
      );
      recommendations = result.rows;
    }

    res.json({
      recommendations,
      algorithm: userId ? 'personalized' : 'top_rated',
      message: userId
        ? '✨ Personalized just for you!'
        : '🌟 Top rated destinations worldwide',
    });
  } catch (error) {
    console.error('Recommendations error:', error);
    res.status(500).json({ error: 'Failed to get recommendations.' });
  }
};

/**
 * POST /api/smart/trip-planner - Auto-generate itinerary from user inputs
 */
const generateItinerary = async (req, res) => {
  try {
    const { destination_id, days, interests = [], budget_level = 'moderate' } = req.body;

    const destResult = await query('SELECT * FROM destinations WHERE id = $1', [destination_id]);
    if (!destResult.rows.length) return res.status(404).json({ error: 'Destination not found.' });

    const dest = destResult.rows[0];
    const highlights = dest.highlights || [];

    const budgetMap = {
      budget: { accommodation: 'Hostel or budget guesthouse', meals: 'Street food and local eateries', transport: 'Public transport or shared rides' },
      moderate: { accommodation: 'Mid-range hotel (3-star)', meals: 'Mix of local restaurants and cafes', transport: 'Uber/taxi and some public transport' },
      luxury: { accommodation: 'Luxury resort or 5-star hotel', meals: 'Fine dining restaurants', transport: 'Private transfers' },
    };

    const tips = budgetMap[budget_level] || budgetMap.moderate;

    // Generate day-by-day itinerary
    const itinerary = [];
    for (let day = 1; day <= Math.min(days, 10); day++) {
      const highlight = highlights[(day - 1) % highlights.length] || `Explore ${dest.name}`;
      itinerary.push({
        day,
        date_offset: `Day ${day}`,
        title: day === 1 ? `Arrival & ${highlight}` : day === days ? `${highlight} & Departure` : `Explore: ${highlight}`,
        morning: day === 1
          ? `Arrive at ${dest.name}, check in. Rest and freshen up.`
          : `Visit ${highlights[(day * 2) % highlights.length] || highlight} in the morning. Best experienced early to avoid crowds.`,
        afternoon: `Explore ${highlights[(day * 2 + 1) % highlights.length] || `local markets and culture of ${dest.name}`}. Grab lunch at a ${tips.meals.toLowerCase()}.`,
        evening: day === days
          ? `Final evening — enjoy a sunset view, pack souvenirs. Depart for your next destination.`
          : `Relax in the evening, enjoy local cuisine. Stay at ${tips.accommodation}.`,
        tips: [
          tips.transport,
          `Best to visit ${highlight} in early morning`,
          interests.includes('photography') ? 'Golden hour is perfect for photography here' : `Wear comfortable shoes for walking`,
        ],
        estimated_cost: budget_level === 'budget' ? '$30-60' : budget_level === 'moderate' ? '$80-150' : '$200-400',
      });
    }

    res.json({
      destination: dest.name,
      country: dest.country,
      days: parseInt(days),
      best_season: dest.best_season,
      budget_level,
      accommodation: tips.accommodation,
      transport: tips.transport,
      itinerary,
      packing_list: generatePackingList(dest.category, interests),
      pro_tips: [
        `Best time to visit ${dest.name}: ${dest.best_season}`,
        `Entry fee: ${dest.entry_fee > 0 ? `${dest.currency} ${dest.entry_fee}` : 'Free'}`,
        'Book accommodations at least 2 weeks in advance',
        'Learn a few words in the local language — locals appreciate it!',
        interests.includes('food') ? 'Join a local cooking class for an authentic experience' : 'Try the local street food safely',
      ],
    });
  } catch (error) {
    console.error('Itinerary error:', error);
    res.status(500).json({ error: 'Failed to generate itinerary.' });
  }
};

const generatePackingList = (category, interests) => {
  const base = ['Passport & documents', 'Travel insurance', 'Phone charger & adapters', 'First aid kit', 'Local currency'];
  const categoryMap = {
    beach: ['Sunscreen SPF 50+', 'Swimwear', 'Flip flops', 'Snorkeling gear', 'Beach towel'],
    mountain: ['Hiking boots', 'Warm layers', 'Rain jacket', 'Trekking poles', 'Thermal underwear'],
    city: ['Comfortable walking shoes', 'Light jacket', 'Day backpack', 'City map/offline maps'],
    wildlife: ['Binoculars', 'Insect repellent', 'Neutral-colored clothing', 'Camera with zoom lens'],
    cultural: ['Modest clothing (for temples)', 'Scarf/shawl', 'Comfortable sandals'],
    adventure: ['Helmet', 'Waterproof bag', 'Energy bars', 'Gloves', 'Safety gear'],
    heritage: ['Comfortable shoes', 'Sunhat', 'Guidebook', 'Water bottle'],
    nature: ['Rain poncho', 'Waterproof boots', 'Layers', 'Insect repellent'],
  };
  const extras = interests.includes('photography') ? ['Camera + extra batteries', 'Tripod', 'Memory cards'] : [];
  return [...base, ...(categoryMap[category] || []), ...extras];
};

/**
 * GET /api/smart/budget-calculator - Calculate trip budget estimate
 */
const calculateBudget = async (req, res) => {
  try {
    const { destination_id, days, travelers = 1, budget_level = 'moderate' } = req.query;

    const destResult = await query('SELECT * FROM destinations WHERE id = $1', [destination_id]);
    if (!destResult.rows.length) return res.status(404).json({ error: 'Destination not found.' });

    const dest = destResult.rows[0];

    const costs = {
      budget: { accommodation: 20, meals: 15, transport: 10, activities: 15, misc: 10 },
      moderate: { accommodation: 80, meals: 40, transport: 30, activities: 40, misc: 25 },
      luxury: { accommodation: 250, meals: 120, transport: 80, activities: 100, misc: 60 },
    };

    const daily = costs[budget_level] || costs.moderate;
    const perPersonPerDay = Object.values(daily).reduce((a, b) => a + b, 0);
    const totalPerPerson = (perPersonPerDay * parseInt(days)) + parseFloat(dest.entry_fee || 0);
    const totalAll = totalPerPerson * parseInt(travelers);

    res.json({
      destination: dest.name,
      days: parseInt(days),
      travelers: parseInt(travelers),
      budget_level,
      currency: 'USD',
      breakdown: {
        accommodation_per_day: daily.accommodation,
        meals_per_day: daily.meals,
        transport_per_day: daily.transport,
        activities_per_day: daily.activities,
        misc_per_day: daily.misc,
        entry_fee: dest.entry_fee,
      },
      estimates: {
        per_person_per_day: perPersonPerDay,
        per_person_total: totalPerPerson,
        total_all_travelers: totalAll,
        with_buffer_10pct: Math.round(totalAll * 1.1),
      },
      tips: [
        'Book accommodations and flights 2-3 months in advance for best prices',
        `Best season: ${dest.best_season}`,
        'Consider travel insurance (adds ~10% to total cost)',
      ],
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to calculate budget.' });
  }
};

/**
 * GET /api/smart/similar/:id - Find similar destinations
 */
const getSimilarDestinations = async (req, res) => {
  try {
    const { id } = req.params;
    const { limit = 4 } = req.query;

    const dest = await query('SELECT category, country FROM destinations WHERE id = $1', [id]);
    if (!dest.rows.length) return res.status(404).json({ error: 'Destination not found.' });

    const { category, country } = dest.rows[0];

    const result = await query(
      `SELECT id, name, slug, country, category, short_description, image_url,
              average_rating, total_reviews, entry_fee, currency, best_season
       FROM destinations
       WHERE is_active = true AND id != $1
         AND (category = $2 OR country = $3)
       ORDER BY average_rating DESC
       LIMIT $4`,
      [id, category, country, limit]
    );

    res.json({ similar: result.rows });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch similar destinations.' });
  }
};

/**
 * GET /api/smart/trending - Trending destinations based on recent reviews
 */
const getTrending = async (req, res) => {
  try {
    const result = await query(
      `SELECT d.id, d.name, d.slug, d.country, d.category, d.image_url,
              d.average_rating, d.total_reviews, d.short_description,
              COUNT(r.id) as recent_reviews
       FROM destinations d
       LEFT JOIN reviews r ON r.destination_id = d.id
         AND r.created_at > NOW() - INTERVAL '30 days'
       WHERE d.is_active = true
       GROUP BY d.id
       ORDER BY recent_reviews DESC, d.average_rating DESC
       LIMIT 8`
    );
    res.json({ trending: result.rows });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch trending destinations.' });
  }
};

module.exports = { getRecommendations, generateItinerary, calculateBudget, getSimilarDestinations, getTrending };
