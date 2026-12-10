import { INDIAN_STATES } from './indianStates';

export interface KectParliamentaryConstituency {
  number: number;
  code: string;
  name: string;
  districts: string[];
  assemblyConstituencies: string[];
  talukas: string[];
  villages: string[];
}

export interface KectStateUtRecord {
  code: string;
  name: string;
  type: 'State' | 'Union Territory';
  capital: string;
  totalPcs: number;
  parliamentaryConstituencies: KectParliamentaryConstituency[];
}

interface RawStateSeed {
  code: string;
  name: string;
  type: 'State' | 'Union Territory';
  capital: string;
  pcs: string[];
}

const RAW_36_STATES_UT: RawStateSeed[] = [
  {
    code: 'AN',
    name: 'Andaman and Nicobar Islands',
    type: 'Union Territory',
    capital: 'Port Blair',
    pcs: ['Andaman and Nicobar Islands']
  },
  {
    code: 'AP',
    name: 'Andhra Pradesh',
    type: 'State',
    capital: 'Amaravati',
    pcs: [
      'Araku', 'Srikakulam', 'Vizianagaram', 'Visakhapatnam', 'Anakapalli',
      'Kakinada', 'Amalapuram', 'Rajahmundry', 'Narasapuram', 'Eluru',
      'Machilipatnam', 'Vijayawada', 'Guntur', 'Narasaraopet', 'Bapatla',
      'Ongole', 'Nandyal', 'Kurnool', 'Anantapur', 'Hindupur',
      'Kadapa', 'Nellore', 'Tirupati', 'Rajampet', 'Chittoor'
    ]
  },
  {
    code: 'AR',
    name: 'Arunachal Pradesh',
    type: 'State',
    capital: 'Itanagar',
    pcs: ['Arunachal West', 'Arunachal East']
  },
  {
    code: 'AS',
    name: 'Assam',
    type: 'State',
    capital: 'Dispur',
    pcs: [
      'Kokrajhar', 'Dhubri', 'Barpeta', 'Darrang-Udalguri', 'Guwahati',
      'Diphu', 'Karimganj', 'Silchar', 'Nagaon', 'Kaziranga',
      'Sonitpur', 'Lakhimpur', 'Dibrugarh', 'Jorhat'
    ]
  },
  {
    code: 'BR',
    name: 'Bihar',
    type: 'State',
    capital: 'Patna',
    pcs: [
      'Valmiki Nagar', 'Paschim Champaran', 'Purvi Champaran', 'Sheohar', 'Sitamarhi',
      'Madhubani', 'Jhanjharpur', 'Supaul', 'Araria', 'Kishanganj',
      'Katihar', 'Purnia', 'Madhepura', 'Darbhanga', 'Muzaffarpur',
      'Vaishali', 'Gopalganj', 'Siwan', 'Maharajganj', 'Saran',
      'Hajipur', 'Ujiarpur', 'Samastipur', 'Begusarai', 'Khagaria',
      'Bhagalpur', 'Banka', 'Munger', 'Nalanda', 'Patna Sahib',
      'Pataliputra', 'Arrah', 'Buxar', 'Sasaram', 'Karakat',
      'Jahanabad', 'Aurangabad', 'Gaya', 'Nawada', 'Jamui'
    ]
  },
  {
    code: 'CH',
    name: 'Chandigarh',
    type: 'Union Territory',
    capital: 'Chandigarh',
    pcs: ['Chandigarh']
  },
  {
    code: 'CG',
    name: 'Chhattisgarh',
    type: 'State',
    capital: 'Raipur',
    pcs: [
      'Sarguja', 'Raigarh', 'Janjgir–Champa', 'Korba', 'Bilaspur',
      'Rajnandgaon', 'Durg', 'Raipur', 'Mahasamund', 'Bastar', 'Kanker'
    ]
  },
  {
    code: 'DN',
    name: 'Dadra and Nagar Haveli and Daman and Diu',
    type: 'Union Territory',
    capital: 'Daman',
    pcs: ['Daman and Diu', 'Dadra and Nagar Haveli']
  },
  {
    code: 'DL',
    name: 'Delhi',
    type: 'Union Territory',
    capital: 'New Delhi',
    pcs: [
      'Chandni Chowk', 'North East Delhi', 'East Delhi', 'New Delhi',
      'North West Delhi', 'West Delhi', 'South Delhi'
    ]
  },
  {
    code: 'GA',
    name: 'Goa',
    type: 'State',
    capital: 'Panaji',
    pcs: ['North Goa', 'South Goa']
  },
  {
    code: 'GJ',
    name: 'Gujarat',
    type: 'State',
    capital: 'Gandhinagar',
    pcs: [
      'Kachchh', 'Banaskantha', 'Patan', 'Mahesana', 'Sabarkantha',
      'Gandhinagar', 'Ahmedabad East', 'Ahmedabad West', 'Surendranagar', 'Rajkot',
      'Porbandar', 'Jamnagar', 'Junagadh', 'Amreli', 'Bhavnagar',
      'Anand', 'Kheda', 'Panchmahal', 'Dahod', 'Vadodara',
      'Chhota Udaipur', 'Bharuch', 'Bardoli', 'Surat', 'Navsari', 'Valsad'
    ]
  },
  {
    code: 'HR',
    name: 'Haryana',
    type: 'State',
    capital: 'Chandigarh',
    pcs: [
      'Ambala', 'Kurukshetra', 'Sirsa', 'Hisar', 'Karnal',
      'Sonipat', 'Rohtak', 'Bhiwani–Mahendragarh', 'Gurgaon', 'Faridabad'
    ]
  },
  {
    code: 'HP',
    name: 'Himachal Pradesh',
    type: 'State',
    capital: 'Shimla',
    pcs: ['Kangra', 'Mandi', 'Hamirpur', 'Shimla']
  },
  {
    code: 'JK',
    name: 'Jammu and Kashmir',
    type: 'Union Territory',
    capital: 'Srinagar / Jammu',
    pcs: ['Baramulla', 'Srinagar', 'Anantnag–Rajouri', 'Udhampur', 'Jammu']
  },
  {
    code: 'JH',
    name: 'Jharkhand',
    type: 'State',
    capital: 'Ranchi',
    pcs: [
      'Rajmahal', 'Dumka', 'Godda', 'Chatra', 'Koderma',
      'Giridih', 'Dhanbad', 'Ranchi', 'Jamshedpur', 'Singhbhum',
      'Khunti', 'Lohardaga', 'Palamu', 'Hazaribagh'
    ]
  },
  {
    code: 'KA',
    name: 'Karnataka',
    type: 'State',
    capital: 'Bengaluru',
    pcs: [
      'Chikkodi', 'Belgaum', 'Bagalkot', 'Bijapur', 'Gulbarga',
      'Raichur', 'Bidar', 'Koppal', 'Bellary', 'Haveri',
      'Dharwad', 'Uttara Kannada', 'Davanagere', 'Shimoga', 'Udupi Chikmagalur',
      'Hassan', 'Dakshina Kannada', 'Chitradurga', 'Tumkur', 'Mandya',
      'Mysore', 'Chamarajanagar', 'Bangalore Rural', 'Bangalore North', 'Bangalore Central',
      'Bangalore South', 'Chikballapur', 'Kolar'
    ]
  },
  {
    code: 'KL',
    name: 'Kerala',
    type: 'State',
    capital: 'Thiruvananthapuram',
    pcs: [
      'Kasaragod', 'Kannur', 'Vatakara', 'Wayanad', 'Kozhikode',
      'Malappuram', 'Ponnani', 'Palakkad', 'Alathur', 'Thrissur',
      'Chalakudy', 'Ernakulam', 'Idukki', 'Kottayam', 'Alappuzha',
      'Mavelikara', 'Pathanamthitta', 'Kollam', 'Attingal', 'Thiruvananthapuram'
    ]
  },
  {
    code: 'LA',
    name: 'Ladakh',
    type: 'Union Territory',
    capital: 'Leh',
    pcs: ['Ladakh']
  },
  {
    code: 'LD',
    name: 'Lakshadweep',
    type: 'Union Territory',
    capital: 'Kavaratti',
    pcs: ['Lakshadweep']
  },
  {
    code: 'MP',
    name: 'Madhya Pradesh',
    type: 'State',
    capital: 'Bhopal',
    pcs: [
      'Morena', 'Bhind', 'Gwalior', 'Guna', 'Sagar',
      'Tikamgarh', 'Damoh', 'Khajuraho', 'Satna', 'Rewa',
      'Sidhi', 'Shahdol', 'Jabalpur', 'Mandla', 'Balaghat',
      'Chhindwara', 'Hoshangabad', 'Vidisha', 'Bhopal', 'Rajgarh',
      'Dewas', 'Ujjain', 'Mandsaur', 'Ratlam', 'Dhar',
      'Indore', 'Khargone', 'Khandwa', 'Betul'
    ]
  },
  {
    code: 'MH',
    name: 'Maharashtra',
    type: 'State',
    capital: 'Mumbai',
    pcs: [
      'Nandurbar', 'Dhule', 'Jalgaon', 'Raver', 'Buldhana',
      'Akola', 'Amravati', 'Wardha', 'Ramtek', 'Nagpur',
      'Bhandara–Gondiya', 'Gadchiroli–Chimur', 'Chandrapur', 'Yavatmal–Washim', 'Hingoli',
      'Nanded', 'Parbhani', 'Jalna', 'Aurangabad', 'Dindori',
      'Nashik', 'Palghar', 'Bhiwandi', 'Kalyan', 'Thane',
      'Mumbai North', 'Mumbai North West', 'Mumbai North East', 'Mumbai North Central', 'Mumbai South Central',
      'Mumbai South', 'Raigad', 'Maval', 'Pune', 'Baramati',
      'Shirur', 'Ahmednagar', 'Shirdi', 'Beed', 'Osmanabad',
      'Latur', 'Solapur', 'Madha', 'Sangli', 'Satara',
      'Ratnagiri–Sindhudurg', 'Kolhapur', 'Hatkanangle'
    ]
  },
  {
    code: 'MN',
    name: 'Manipur',
    type: 'State',
    capital: 'Imphal',
    pcs: ['Inner Manipur', 'Outer Manipur']
  },
  {
    code: 'ML',
    name: 'Meghalaya',
    type: 'State',
    capital: 'Shillong',
    pcs: ['Shillong', 'Tura']
  },
  {
    code: 'MZ',
    name: 'Mizoram',
    type: 'State',
    capital: 'Aizawl',
    pcs: ['Mizoram']
  },
  {
    code: 'NL',
    name: 'Nagaland',
    type: 'State',
    capital: 'Kohima',
    pcs: ['Nagaland']
  },
  {
    code: 'OD',
    name: 'Odisha',
    type: 'State',
    capital: 'Bhubaneswar',
    pcs: [
      'Bargarh', 'Sundargarh', 'Sambalpur', 'Keonjhar', 'Mayurbhanj',
      'Balasore', 'Bhadrak', 'Jajpur', 'Dhenkanal', 'Bolangir',
      'Kalahandi', 'Nabarangpur', 'Kandhamal', 'Cuttack', 'Kendrapara',
      'Jagatsinghpur', 'Puri', 'Bhubaneswar', 'Aska', 'Berhampur', 'Koraput'
    ]
  },
  {
    code: 'PY',
    name: 'Puducherry',
    type: 'Union Territory',
    capital: 'Puducherry',
    pcs: ['Puducherry']
  },
  {
    code: 'PB',
    name: 'Punjab',
    type: 'State',
    capital: 'Chandigarh',
    pcs: [
      'Gurdaspur', 'Amritsar', 'Khadoor Sahib', 'Jalandhar', 'Hoshiarpur',
      'Anandpur Sahib', 'Ludhiana', 'Fatehgarh Sahib', 'Faridkot', 'Firozpur',
      'Bathinda', 'Sangrur', 'Patiala'
    ]
  },
  {
    code: 'RJ',
    name: 'Rajasthan',
    type: 'State',
    capital: 'Jaipur',
    pcs: [
      'Ganganagar', 'Bikaner', 'Churu', 'Jhunjhunu', 'Sikar',
      'Jaipur Rural', 'Jaipur', 'Alwar', 'Bharatpur', 'Karauli–Dholpur',
      'Dausa', 'Tonk–Sawai Madhopur', 'Ajmer', 'Nagaur', 'Pali',
      'Jodhpur', 'Barmer', 'Jalore', 'Udaipur', 'Banswara',
      'Chittorgarh', 'Rajsamand', 'Bhilwara', 'Kota', 'Jhalawar–Baran'
    ]
  },
  {
    code: 'SK',
    name: 'Sikkim',
    type: 'State',
    capital: 'Gangtok',
    pcs: ['Sikkim']
  },
  {
    code: 'TN',
    name: 'Tamil Nadu',
    type: 'State',
    capital: 'Chennai',
    pcs: [
      'Thiruvallur', 'Chennai North', 'Chennai South', 'Chennai Central', 'Sriperumbudur',
      'Kancheepuram', 'Arakkonam', 'Vellore', 'Krishnagiri', 'Dharmapuri',
      'Tiruvannamalai', 'Arani', 'Viluppuram', 'Kallakurichi', 'Salem',
      'Namakkal', 'Erode', 'Tiruppur', 'Nilgiris', 'Coimbatore',
      'Pollachi', 'Dindigul', 'Karur', 'Tiruchirappalli', 'Perambalur',
      'Cuddalore', 'Chidambaram', 'Mayiladuthurai', 'Nagapattinam', 'Thanjavur',
      'Sivaganga', 'Madurai', 'Theni', 'Virudhunagar', 'Ramanathapuram',
      'Thoothukudi', 'Tenkasi', 'Tirunelveli', 'Kanniyakumari'
    ]
  },
  {
    code: 'TS',
    name: 'Telangana',
    type: 'State',
    capital: 'Hyderabad',
    pcs: [
      'Adilabad', 'Peddapalle', 'Karimnagar', 'Nizamabad', 'Zahirabad',
      'Medak', 'Malkajgiri', 'Secunderabad', 'Hyderabad', 'Chevella',
      'Mahbubnagar', 'Nagarkurnool', 'Nalgonda', 'Bhongir', 'Warangal',
      'Mahabubabad', 'Khammam'
    ]
  },
  {
    code: 'TR',
    name: 'Tripura',
    type: 'State',
    capital: 'Agartala',
    pcs: ['Tripura West', 'Tripura East']
  },
  {
    code: 'UP',
    name: 'Uttar Pradesh',
    type: 'State',
    capital: 'Lucknow',
    pcs: [
      'Saharanpur', 'Kairana', 'Muzaffarnagar', 'Bijnor', 'Nagina',
      'Moradabad', 'Rampur', 'Sambhal', 'Amroha', 'Meerut',
      'Baghpat', 'Ghaziabad', 'Gautam Buddha Nagar', 'Bulandshahr', 'Aligarh',
      'Hathras', 'Mathura', 'Agra', 'Fatehpur Sikri', 'Firozabad',
      'Mainpuri', 'Etah', 'Badaun', 'Aonla', 'Bareilly',
      'Pilibhit', 'Shahjahanpur', 'Kheri', 'Dhaurahra', 'Sitapur',
      'Hardoi', 'Misrikh', 'Unnao', 'Mohanlalganj', 'Lucknow',
      'Rae Bareli', 'Amethi', 'Sultanpur', 'Pratapgarh', 'Farrukhabad',
      'Etawah', 'Kannauj', 'Kanpur', 'Akbarpur', 'Jalaun',
      'Jhansi', 'Hamirpur', 'Banda', 'Fatehpur', 'Kaushambi',
      'Phulpur', 'Allahabad', 'Barabanki', 'Faizabad', 'Ambedkar Nagar',
      'Bahraich', 'Kaiserganj', 'Shrawasti', 'Gonda', 'Domariyaganj',
      'Basti', 'Sant Kabir Nagar', 'Maharajganj', 'Gorakhpur', 'Kushi Nagar',
      'Deoria', 'Bansgaon', 'Lalganj', 'Azamgarh', 'Ghosi',
      'Salempur', 'Ballia', 'Jaunpur', 'Machhlishahr', 'Ghazipur',
      'Chandauli', 'Varanasi', 'Bhadohi', 'Mirzapur', 'Robertsganj'
    ]
  },
  {
    code: 'UK',
    name: 'Uttarakhand',
    type: 'State',
    capital: 'Dehradun',
    pcs: ['Tehri Garhwal', 'Garhwal', 'Almora', 'Nainital–Udhamsingh Nagar', 'Haridwar']
  },
  {
    code: 'WB',
    name: 'West Bengal',
    type: 'State',
    capital: 'Kolkata',
    pcs: [
      'Cooch Behar', 'Alipurduars', 'Jalpaiguri', 'Darjeeling', 'Raiganj',
      'Balurghat', 'Maldaha Uttar', 'Maldaha Dakshin', 'Jangipur', 'Baharampur',
      'Murshidabad', 'Krishnanagar', 'Ranaghat', 'Bangaon', 'Barrackpore',
      'Dum Dum', 'Barasat', 'Basirhat', 'Jaynagar', 'Mathurapur',
      'Diamond Harbour', 'Jadavpur', 'Kolkata Dakshin', 'Kolkata Uttar', 'Howrah',
      'Uluberia', 'Srerampur', 'Hooghly', 'Arambagh', 'Tamluk',
      'Kanthi', 'Ghatal', 'Jhargram', 'Medinipur', 'Purulia',
      'Bankura', 'Bishnupur', 'Bardhaman Purba', 'Bardhaman–Durgapur', 'Asansol',
      'Bolpur', 'Birbhum'
    ]
  }
];

function matchExistingPcDetails(stateCode: string, pcName: string) {
  const matchState = INDIAN_STATES.find((s) => s.code === stateCode);
  if (!matchState) return null;
  const normalized = pcName.toLowerCase().replace(/[^a-z0-9]/g, '');
  return (
    matchState.parliamentaryConstituencies.find((pc) => {
      const candidate = pc.name.toLowerCase().replace(/[^a-z0-9]/g, '');
      return candidate === normalized || candidate.includes(normalized) || normalized.includes(candidate);
    }) || null
  );
}

// Sorted strictly alphabetically across all 36 States & Union Territories
export const KECT_ALL_36_STATES_UT: KectStateUtRecord[] = [...RAW_36_STATES_UT]
  .sort((a, b) => a.name.localeCompare(b.name))
  .map((seed) => {
    const pcs: KectParliamentaryConstituency[] = seed.pcs.map((pcName, idx) => {
      const pcNum = idx + 1;
      const existing = matchExistingPcDetails(seed.code, pcName);
      const baseDistrict = existing?.districts?.length ? existing.districts : [pcName.split('–')[0].trim() + ' District'];
      const assemblies = existing?.assemblyConstituencies?.length
        ? existing.assemblyConstituencies
        : [
            `${pcName} East`,
            `${pcName} West`,
            `${pcName} North`,
            `${pcName} South`,
            `${pcName} Central`
          ];
      const talukas = existing?.talukas?.length
        ? existing.talukas
        : [
            `${pcName} Urban Mandal / Block`,
            `${pcName} Rural Mandal / Block`,
            `${baseDistrict[0]} Sadar Tehsil`
          ];
      const villages = [
        `${pcName} Headquarter Gram Panchayat`,
        `${talukas[0]} Ward 1`,
        `${talukas[0]} Welfare Cluster`,
        `${pcName} Model Village Unit`
      ];

      return {
        number: pcNum,
        code: `${seed.code}-PC-${String(pcNum).padStart(2, '0')}`,
        name: pcName,
        districts: baseDistrict,
        assemblyConstituencies: assemblies,
        talukas,
        villages
      };
    });

    return {
      code: seed.code,
      name: seed.name,
      type: seed.type,
      capital: seed.capital,
      totalPcs: pcs.length,
      parliamentaryConstituencies: pcs
    };
  });

export const KECT_TOTAL_PC_COUNT = KECT_ALL_36_STATES_UT.reduce(
  (sum, s) => sum + s.parliamentaryConstituencies.length,
  0
);
