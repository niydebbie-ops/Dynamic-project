const Service = require("../models/Service");

const defaultServices = [
  {
    title: "Airport Pickup",
    description: "Reliable airport pickup and drop-off coordination for visitors arriving in Uganda.",
    category: "Transport",
    featured: true
  },
  {
    title: "Vehicle Rental",
    description: "Flexible vehicle rental options for city travel, tours, and business transport.",
    category: "Transport",
    featured: true
  },
  {
    title: "Tourism Guard",
    description: "Travel support and guidance for clients exploring destinations safely and confidently.",
    category: "Tourism",
    featured: true
  },
  {
    title: "Wedding Registration",
    description: "Assistance with wedding-related documentation and registration logistics.",
    category: "Documentation",
    featured: false
  },
  {
    title: "Company and NGO Registration",
    description: "Support for company and NGO registration processes for local and international clients.",
    category: "Business Services",
    featured: false
  },
  {
    title: "Full Furnished Apartments",
    description: "Help clients find finished and fully furnished accommodation for short or long stays.",
    category: "Accommodation",
    featured: true
  },
  {
    title: "Graphic Design",
    description: "Branding and design support for businesses, events, and promotional materials.",
    category: "Creative Services",
    featured: false
  }
];

async function seedServices() {
  const count = await Service.countDocuments();

  if (count === 0) {
    await Service.insertMany(defaultServices);
    console.log("Default services seeded.");
  }
}

module.exports = seedServices;
