const mongoose = require('mongoose');

const BIKE_CATEGORIES = [
  'Sports Bikes',
  'Naked Bikes',
  'Super Bikes',
  'Cruiser Bikes',
  'Adventure Bikes',
  'Street Bikes'
];

const BIKE_BRANDS = [
  'KTM',
  'Yamaha',
  'Kawasaki',
  'Royal Enfield',
  'Honda',
  'Bajaj',
  'TVS',
  'Suzuki',
  'BMW',
  'Ducati',
  'Triumph'
];

const bikeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Bike name is required'],
      trim: true
    },
    brand: {
      type: String,
      required: [true, 'Brand name is required'],
      trim: true,
      enum: {
        values: BIKE_BRANDS,
        message: '{VALUE} is not a supported brand'
      }
    },
    model: {
      type: String,
      required: [true, 'Model code/variant is required'],
      trim: true
    },
    year: {
      type: Number,
      required: [true, 'Manufacturing year is required'],
      min: [1990, 'Year must be 1990 or later'],
      max: [2030, 'Year looks invalid']
    },
    price: {
      type: Number,
      required: [true, 'Price in INR is required'],
      min: [10000, 'Price must be a valid INR amount']
    },
    image: {
      type: String,
      required: [true, 'Primary bike image is required'],
      trim: true
    },
    images: {
      type: [String],
      default: []
    },
    category: {
      type: String,
      required: [true, 'Bike category is required'],
      enum: {
        values: BIKE_CATEGORIES,
        message: '{VALUE} is not a supported category'
      }
    },
    // Engine Details
    engineCC: {
      type: Number,
      required: [true, 'Engine capacity (CC) is required'],
      min: [50, 'Engine CC must be at least 50']
    },
    engineType: {
      type: String,
      required: [true, 'Engine type is required'],
      trim: true
    },
    cylinders: {
      type: Number,
      required: [true, 'Number of cylinders is required'],
      min: [1, 'Cylinders must be at least 1']
    },
    power: {
      type: String,
      required: [true, 'Maximum power is required'],
      trim: true
    },
    torque: {
      type: String,
      required: [true, 'Maximum torque is required'],
      trim: true
    },
    coolingSystem: {
      type: String,
      required: [true, 'Cooling system is required'],
      trim: true
    },
    fuelSystem: {
      type: String,
      required: [true, 'Fuel system is required'],
      trim: true
    },
    compressionRatio: {
      type: String,
      default: 'Not specified by manufacturer',
      trim: true
    },
    // Performance
    mileage: {
      type: String,
      required: [true, 'Mileage is required'],
      trim: true
    },
    topSpeed: {
      type: String,
      required: [true, 'Top speed is required'],
      trim: true
    },
    acceleration: {
      type: String,
      default: 'Not officially rated',
      trim: true
    },
    transmission: {
      type: String,
      required: [true, 'Transmission is required'],
      trim: true
    },
    gears: {
      type: Number,
      required: [true, 'Number of gears is required'],
      min: [1, 'Gears must be at least 1']
    },
    // Dimensions
    fuelTankCapacity: {
      type: String,
      required: [true, 'Fuel tank capacity is required'],
      trim: true
    },
    kerbWeight: {
      type: String,
      required: [true, 'Kerb weight is required'],
      trim: true
    },
    seatHeight: {
      type: String,
      required: [true, 'Seat height is required'],
      trim: true
    },
    groundClearance: {
      type: String,
      required: [true, 'Ground clearance is required'],
      trim: true
    },
    wheelbase: {
      type: String,
      required: [true, 'Wheelbase is required'],
      trim: true
    },
    // Braking and Suspension
    frontBrake: {
      type: String,
      required: [true, 'Front brake specification is required'],
      trim: true
    },
    rearBrake: {
      type: String,
      required: [true, 'Rear brake specification is required'],
      trim: true
    },
    abs: {
      type: String,
      required: [true, 'ABS specification is required'],
      trim: true
    },
    frontSuspension: {
      type: String,
      required: [true, 'Front suspension specification is required'],
      trim: true
    },
    rearSuspension: {
      type: String,
      required: [true, 'Rear suspension specification is required'],
      trim: true
    },
    // Tyres
    frontTyre: {
      type: String,
      required: [true, 'Front tyre size is required'],
      trim: true
    },
    rearTyre: {
      type: String,
      required: [true, 'Rear tyre size is required'],
      trim: true
    },
    // Additional Information
    features: {
      type: [String],
      default: []
    },
    pros: {
      type: [String],
      default: []
    },
    cons: {
      type: [String],
      default: []
    },
    description: {
      type: String,
      required: [true, 'Overall description is required'],
      trim: true
    },
    isFeatured: {
      type: Boolean,
      default: false
    },
    isLatest: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

bikeSchema.index({ name: 'text', brand: 'text', model: 'text', category: 'text' });

module.exports = mongoose.model('Bike', bikeSchema);
module.exports.BIKE_CATEGORIES = BIKE_CATEGORIES;
module.exports.BIKE_BRANDS = BIKE_BRANDS;
