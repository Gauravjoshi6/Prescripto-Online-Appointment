import 'dotenv/config'
import connectDB from "./config/mongodb.js"
import doctorModel from "./models/doctorModel.js"
import userModel from "./models/userModel.js"
import appointmentModel from "./models/appointmentModel.js"
import bcrypt from 'bcrypt'

const seedDatabase = async () => {
    try {
        await connectDB()
        console.log('Database connected for seeding...')

        // Clear existing data
        await doctorModel.deleteMany({})
        await userModel.deleteMany({})
        await appointmentModel.deleteMany({})
        console.log('✅ Previous data cleared')

        // Doctors data (let MongoDB generate _id)
        const doctorsData = [
            {
                name: 'Dr. Sarah Johnson',
                email: 'doctor1@prescripto.com',
                password: await bcrypt.hash('doctor123', 10),
                image: 'https://via.placeholder.com/250x250?text=Dr.+Sarah+Johnson',
                speciality: 'General physician',
                degree: 'MBBS',
                experience: '8 years',
                about: 'Dedicated to providing comprehensive healthcare with a focus on preventive medicine and patient education. Always approachable and listens attentively to patient concerns.',
                fees: 500,
                address: { line1: '123 Medical Plaza', line2: 'Downtown District' },
                available: true,
                slots_booked: {},
                date: Date.now()
            },
            {
                name: 'Dr. Michael Brown',
                email: 'doctor2@prescripto.com',
                password: await bcrypt.hash('doctor123', 10),
                image: 'https://via.placeholder.com/250x250?text=Dr.+Michael+Brown',
                speciality: 'Gastroenterologist',
                degree: 'MD',
                experience: '12 years',
                about: 'Expert in gastroenterology with extensive experience in diagnosing and treating digestive conditions. Uses latest diagnostic technologies for accurate assessment.',
                fees: 800,
                address: { line1: '456 Heart Care Center', line2: 'Medical Park' },
                available: true,
                slots_booked: {},
                date: Date.now()
            },
            {
                name: 'Dr. Emily Davis',
                email: 'doctor3@prescripto.com',
                password: await bcrypt.hash('doctor123', 10),
                image: 'https://via.placeholder.com/250x250?text=Dr.+Emily+Davis',
                speciality: 'Dermatologist',
                degree: 'MBBS, MD',
                experience: '6 years',
                about: 'Specialized in treating skin conditions and providing cosmetic dermatology services. Committed to improving patient confidence and skin health.',
                fees: 600,
                address: { line1: '789 Skin Clinic', line2: 'Beauty District' },
                available: true,
                slots_booked: {},
                date: Date.now()
            },
            {
                name: 'Dr. David Wilson',
                email: 'doctor4@prescripto.com',
                password: await bcrypt.hash('doctor123', 10),
                image: 'https://via.placeholder.com/250x250?text=Dr.+David+Wilson',
                speciality: 'Neurologist',
                degree: 'MD',
                experience: '10 years',
                about: 'Specialized in neurological disorders with expertise in treating migraines, epilepsy, and other brain conditions. Provides compassionate and evidence-based care.',
                fees: 700,
                address: { line1: '321 Neuro Center', line2: 'Health Complex' },
                available: true,
                slots_booked: {},
                date: Date.now()
            },
            {
                name: 'Dr. Jessica Martinez',
                email: 'doctor5@prescripto.com',
                password: await bcrypt.hash('doctor123', 10),
                image: 'https://via.placeholder.com/250x250?text=Dr.+Jessica+Martinez',
                speciality: 'Pediatricians',
                degree: 'MBBS, MD',
                experience: '7 years',
                about: 'Passionate about child healthcare with expertise in treating common childhood illnesses and developmental disorders. Gentle approach with kids.',
                fees: 550,
                address: { line1: '654 Kids Hospital', line2: 'Child Health Zone' },
                available: true,
                slots_booked: {},
                date: Date.now()
            },
            {
                name: 'Dr. James Taylor',
                email: 'doctor6@prescripto.com',
                password: await bcrypt.hash('doctor123', 10),
                image: 'https://via.placeholder.com/250x250?text=Dr.+James+Taylor',
                speciality: 'Gynecologist',
                degree: 'MBBS',
                experience: '9 years',
                about: 'Primary care physician focused on building long-term relationships with patients. Offers comprehensive health management and preventive care strategies.',
                fees: 500,
                address: { line1: '987 Medical Center', line2: 'Prime Health Area' },
                available: true,
                slots_booked: {},
                date: Date.now()
            }
        ]

        // Add doctors to database
        const insertedDoctors = await doctorModel.insertMany(doctorsData)
        console.log('✅ 6 doctors added to database')
        
        // Store first doctor ID for appointment
        const firstDoctorId = insertedDoctors[0]._id

        // Test user
        const testUserPassword = await bcrypt.hash('user123', 10)
        const testUserData = {
            name: 'Test User',
            email: 'user@prescripto.com',
            password: testUserPassword,
            phone: '9876543210',
            address: { line1: 'Test Address Line 1', line2: 'Test Address Line 2' },
            gender: 'Male',
            dob: '1995-01-15'
        }

        const newUser = await userModel.create(testUserData)
        const testUserId = newUser._id
        console.log('✅ Test user added to database')
        console.log('📧 Email: user@prescripto.com')
        console.log('🔑 Password: user123')

        // Add sample appointment with first doctor
        const firstDoctor = insertedDoctors[0]
        const sampleAppointment = {
            userId: testUserId,
            docId: firstDoctorId,
            userData: {
                name: testUserData.name,
                email: testUserData.email,
                phone: testUserData.phone,
                address: testUserData.address,
                gender: testUserData.gender,
                dob: testUserData.dob
            },
            docData: {
                _id: firstDoctorId,
                name: firstDoctor.name,
                speciality: firstDoctor.speciality,
                fees: firstDoctor.fees,
                address: firstDoctor.address
            },
            amount: firstDoctor.fees,
            slotDate: '12_12_2025',
            slotTime: '10:00 AM',
            date: Date.now(),
            cancelled: false,
            payment: false,
            isCompleted: false
        }

        await appointmentModel.create(sampleAppointment)
        console.log('✅ Sample appointment added')

        console.log('\n✨ Database seeding completed!')
        console.log('\n📋 Doctor Login Credentials:')
        insertedDoctors.forEach(doc => {
            console.log(`  Email: ${doc.email} | Password: doctor123 | ID: ${doc._id}`)
        })

        process.exit(0)
    } catch (error) {
        console.error('❌ Error seeding database:', error.message)
        process.exit(1)
    }
}

seedDatabase()
