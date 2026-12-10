import { IndianStateData } from '../types';

export const INDIAN_STATES: IndianStateData[] = [
  // ==========================================
  // 28 STATES OF INDIA (Official Names)
  // ==========================================
  {
    name: 'Andhra Pradesh',
    code: 'AP',
    type: 'state',
    themeColor: '#059669', // Emerald
    parliamentaryConstituencies: [
      {
        id: 'AP-01',
        name: 'Visakhapatnam',
        districts: ['Visakhapatnam', 'Anakapalli'],
        assemblyConstituencies: ['Srungavarapukota', 'Bheemili', 'Visakhapatnam East', 'Visakhapatnam South', 'Visakhapatnam North', 'Visakhapatnam West', 'Gajuwaka'],
        talukas: ['Visakhapatnam Urban', 'Visakhapatnam Rural', 'Gajuwaka', 'Pendurthi', 'Bheemunipatnam', 'Anandapuram'],
        assemblyMapping: {
          'Srungavarapukota': ['Srungavarapukota Mandal', 'Vepada Mandal', 'Kothavalasa Mandal'],
          'Bheemili': ['Bheemunipatnam Mandal', 'Anandapuram Mandal', 'Padmanabham Mandal'],
          'Visakhapatnam East': ['Visakhapatnam East Mandal', 'Arilova Mandal'],
          'Visakhapatnam South': ['Visakhapatnam South Mandal', 'Maharanipeta Mandal'],
          'Visakhapatnam North': ['Visakhapatnam North Mandal', 'Seethammadhara Mandal'],
          'Visakhapatnam West': ['Visakhapatnam West Mandal', 'Gopalapatnam Mandal'],
          'Gajuwaka': ['Gajuwaka Mandal', 'Pedagantyada Mandal']
        }
      },
      {
        id: 'AP-02',
        name: 'Vijayawada',
        districts: ['NTR', 'Krishna'],
        assemblyConstituencies: ['Tiruvuru', 'Vijayawada West', 'Vijayawada Central', 'Vijayawada East', 'Mylavaram', 'Nandigama', 'Jaggayyapeta'],
        talukas: ['Vijayawada Urban', 'Vijayawada Rural', 'Mylavaram', 'Ibrahimpatnam', 'Nandigama', 'Jaggayyapeta', 'Tiruvuru'],
        assemblyMapping: {
          'Tiruvuru': ['Tiruvuru Mandal', 'Gampalagudem Mandal', 'A Konduru Mandal'],
          'Vijayawada West': ['Vijayawada West Mandal', 'Bhavanipuram Mandal'],
          'Vijayawada Central': ['Vijayawada Central Mandal', 'Satyanarayanapuram Mandal'],
          'Vijayawada East': ['Vijayawada East Mandal', 'Patamata Mandal', 'Gunadala Mandal'],
          'Mylavaram': ['Mylavaram Mandal', 'Ibrahimpatnam Mandal', 'G Konduru Mandal'],
          'Nandigama': ['Nandigama Mandal', 'Kanchikacherla Mandal', 'Veerullapadu Mandal'],
          'Jaggayyapeta': ['Jaggayyapeta Mandal', 'Vatsavai Mandal', 'Penuganchiprolu Mandal']
        }
      },
      {
        id: 'AP-03',
        name: 'Guntur',
        districts: ['Guntur'],
        assemblyConstituencies: ['Tadikonda', 'Mangalagiri', 'Ponnuru', 'Tenali', 'Prathipadu', 'Guntur West', 'Guntur East'],
        talukas: ['Guntur East', 'Guntur West', 'Tenali', 'Mangalagiri', 'Tadikonda', 'Ponnuru', 'Prathipadu'],
        assemblyMapping: {
          'Tadikonda': ['Tadikonda Mandal', 'Medikonduru Mandal', 'Phirangipuram Mandal'],
          'Mangalagiri': ['Mangalagiri Mandal', 'Tadepalli Mandal', 'Duggirala Mandal'],
          'Ponnuru': ['Ponnuru Mandal', 'Chebrolu Mandal', 'Kakumanu Mandal'],
          'Tenali': ['Tenali Mandal', 'Kollipara Mandal'],
          'Prathipadu': ['Prathipadu Mandal', 'Pedanandipadu Mandal', 'Vatticherukuru Mandal'],
          'Guntur West': ['Guntur West Mandal', 'Nallapadu Mandal', 'Gorantla Mandal'],
          'Guntur East': ['Guntur East Mandal', 'Lalapet Mandal']
        }
      },
      {
        id: 'AP-04',
        name: 'Tirupati',
        districts: ['Tirupati'],
        assemblyConstituencies: ['Sarvepalli', 'Gudur', 'Sullurpeta', 'Venkatagiri', 'Tirupati', 'Srikalahasti', 'Satyavedu'],
        talukas: ['Tirupati Urban', 'Tirupati Rural', 'Chandragiri', 'Srikalahasti', 'Gudur', 'Sullurpeta', 'Venkatagiri'],
        assemblyMapping: {
          'Tirupati': ['Tirupati Urban Mandal', 'Tirupati Rural Mandal', 'Renigunta Mandal'],
          'Srikalahasti': ['Srikalahasti Mandal', 'Thottambedu Mandal', 'Yerpedu Mandal'],
          'Satyavedu': ['Satyavedu Mandal', 'Varadaiahpalem Mandal', 'Nagari Mandal'],
          'Gudur': ['Gudur Mandal', 'Kota Mandal', 'Chillakur Mandal'],
          'Sullurpeta': ['Sullurpeta Mandal', 'Tada Mandal', 'Doravarisatram Mandal'],
          'Venkatagiri': ['Venkatagiri Mandal', 'Balayapalle Mandal', 'Dakkili Mandal'],
          'Sarvepalli': ['Podalakur Mandal', 'Manubolu Mandal', 'Venkatachalam Mandal']
        }
      }
    ]
  },
  {
    name: 'Arunachal Pradesh',
    code: 'AR',
    type: 'state',
    themeColor: '#0d9488', // Teal
    parliamentaryConstituencies: [
      {
        id: 'AR-01',
        name: 'Arunachal West',
        districts: ['Papum Pare', 'West Kameng', 'Tawang', 'East Kameng', 'Lower Subansiri'],
        assemblyConstituencies: ['Lumla', 'Tawang', 'Mukto', 'Dirang', 'Kalaktang', 'Thrizino-Buragaon', 'Bomdila', 'Itanagar', 'Doimukh', 'Sagalee'],
        talukas: ['Itanagar Circle', 'Naharlagun Circle', 'Tawang Circle', 'Bomdila Circle', 'Sagalee Circle', 'Doimukh Circle'],
        assemblyMapping: {
          'Itanagar': ['Itanagar Circle', 'Naharlagun Circle', 'Banderdewa Circle'],
          'Doimukh': ['Doimukh Circle', 'Gumto Circle', 'Toroi Circle'],
          'Sagalee': ['Sagalee Circle', 'Leporiang Circle', 'Parang Circle'],
          'Tawang': ['Tawang Circle', 'Kitpi Circle'],
          'Bomdila': ['Bomdila Circle', 'Nafra Circle']
        }
      },
      {
        id: 'AR-02',
        name: 'Arunachal East',
        districts: ['East Siang', 'Upper Siang', 'Dibang Valley', 'Lohit', 'Changlang', 'Tirap'],
        assemblyConstituencies: ['Pasighat West', 'Pasighat East', 'Mebo', 'Mariyang-Geku', 'Anini', 'Dambuk', 'Roing', 'Tezu', 'Hayuliang', 'Chowkham', 'Namsai', 'Miao', 'Khonsa East', 'Khonsa West'],
        talukas: ['Pasighat Circle', 'Tezu Circle', 'Namsai Circle', 'Roing Circle', 'Khonsa Circle', 'Changlang Circle'],
        assemblyMapping: {
          'Pasighat East': ['Pasighat Circle', 'Mebo Circle'],
          'Tezu': ['Tezu Circle', 'Sunpura Circle'],
          'Namsai': ['Namsai Circle', 'Lathao Circle', 'Chowkham Circle'],
          'Roing': ['Roing Circle', 'Dambuk Circle']
        }
      }
    ]
  },
  {
    name: 'Assam',
    code: 'AS',
    type: 'state',
    themeColor: '#16a34a', // Green
    parliamentaryConstituencies: [
      {
        id: 'AS-01',
        name: 'Guwahati',
        districts: ['Kamrup Metropolitan', 'Kamrup'],
        assemblyConstituencies: ['Jalukbari', 'Dispur', 'Gauhati East', 'Gauhati West', 'Hajo', 'Kamalpur', 'Rangia', 'Boko', 'Chaygaon', 'Palasbari'],
        talukas: ['Guwahati Circle', 'Dispur Circle', 'North Guwahati Circle', 'Palasbari Circle', 'Rangia Circle', 'Hajo Circle'],
        assemblyMapping: {
          'Dispur': ['Dispur Circle', 'Beltola Block', 'Sonapur Block'],
          'Gauhati East': ['Guwahati Circle', 'Chandmari Sub-Division'],
          'Gauhati West': ['Guwahati West Circle', 'Bharalumukh Sub-Division'],
          'Jalukbari': ['Jalukbari Circle', 'Pandu Circle', 'Borjhar Block'],
          'Palasbari': ['Palasbari Circle', 'Rani Development Block']
        }
      },
      {
        id: 'AS-02',
        name: 'Dibrugarh',
        districts: ['Dibrugarh', 'Tinsukia'],
        assemblyConstituencies: ['Moran', 'Dibrugarh', 'Lahowal', 'Duliajan', 'Tingkhong', 'Naharkatia', 'Tinsukia', 'Digboi', 'Margherita'],
        talukas: ['Dibrugarh East Circle', 'Dibrugarh West Circle', 'Tinsukia Circle', 'Naharkatia Circle', 'Digboi Circle'],
        assemblyMapping: {
          'Dibrugarh': ['Dibrugarh East Circle', 'Barbaruah Block'],
          'Duliajan': ['Tengakhat Block', 'Joypur Block'],
          'Tinsukia': ['Tinsukia Sadar Circle', 'Guijan Block'],
          'Digboi': ['Margherita Circle', 'Digboi Urban Block']
        }
      },
      {
        id: 'AS-03',
        name: 'Silchar',
        districts: ['Cachar'],
        assemblyConstituencies: ['Silchar', 'Sonai', 'Dholai', 'Udharbond', 'Lakhipur', 'Barkhola', 'Katigorah'],
        talukas: ['Silchar Sadar Circle', 'Lakhipur Circle', 'Sonai Circle', 'Katigorah Circle'],
        assemblyMapping: {
          'Silchar': ['Silchar Sadar Circle', 'Tarapur Block'],
          'Sonai': ['Sonai Development Block', 'Narsingpur Block'],
          'Lakhipur': ['Lakhipur Circle', 'Binnakandi Block']
        }
      }
    ]
  },
  {
    name: 'Bihar',
    code: 'BR',
    type: 'state',
    themeColor: '#ea580c', // Orange
    parliamentaryConstituencies: [
      {
        id: 'BR-01',
        name: 'Patna Sahib',
        districts: ['Patna'],
        assemblyConstituencies: ['Bakhtiarpur', 'Digha', 'Bankipur', 'Kumhrar', 'Patna Sahib', 'Fatuha'],
        talukas: ['Patna Sadar', 'Digha', 'Bankipur', 'Fatuha', 'Bakhtiarpur', 'Sampatchak'],
        assemblyMapping: {
          'Bankipur': ['Patna Sadar Block', 'Bankipur Ward Circle'],
          'Kumhrar': ['Kumhrar Circle', 'Kankarbagh Ward Block'],
          'Digha': ['Digha Block', 'Danapur Sub-Division'],
          'Patna Sahib': ['Patna City Block', 'Marufganj Ward'],
          'Fatuha': ['Fatuha Block', 'Daniyawan Block'],
          'Bakhtiarpur': ['Bakhtiarpur Block', 'Athmalgola Block']
        }
      },
      {
        id: 'BR-02',
        name: 'Gaya',
        districts: ['Gaya'],
        assemblyConstituencies: ['Sherghati', 'Bela', 'Barachatti', 'Bodh Gaya', 'Gaya Town', 'Belaganj', 'Wazirganj'],
        talukas: ['Gaya Town', 'Bodh Gaya Block', 'Sherghati Block', 'Barachatti Block', 'Belaganj Block', 'Wazirganj Block'],
        assemblyMapping: {
          'Gaya Town': ['Gaya Municipal Block', 'Civil Lines Circle'],
          'Bodh Gaya': ['Bodh Gaya Block', 'Fatehpur Block'],
          'Sherghati': ['Sherghati Block', 'Dobhi Block'],
          'Barachatti': ['Barachatti Block', 'Mohanpur Block']
        }
      },
      {
        id: 'BR-03',
        name: 'Muzaffarpur',
        districts: ['Muzaffarpur'],
        assemblyConstituencies: ['Gaighat', 'Aurai', 'Bochaha', 'Sakra', 'Kurhani', 'Muzaffarpur'],
        talukas: ['Mushahari Block', 'Gaighat Block', 'Aurai Block', 'Bochaha Block', 'Sakra Block', 'Kurhani Block'],
        assemblyMapping: {
          'Muzaffarpur': ['Mushahari Block', 'Muzaffarpur Town Circle'],
          'Kurhani': ['Kurhani Block', 'Maniari Circle'],
          'Gaighat': ['Gaighat Block', 'Kamalpur Circle']
        }
      }
    ]
  },
  {
    name: 'Chhattisgarh',
    code: 'CG',
    type: 'state',
    themeColor: '#0284c7', // Sky Blue
    parliamentaryConstituencies: [
      {
        id: 'CG-01',
        name: 'Raipur',
        districts: ['Raipur', 'Baloda Bazar'],
        assemblyConstituencies: ['Baloda Bazar', 'Bhatapara', 'Dharsiwa', 'Raipur City Gramin', 'Raipur City West', 'Raipur City North', 'Raipur City South', 'Arang', 'Abhanpur'],
        talukas: ['Raipur Tehsil', 'Dharsiwa Tehsil', 'Arang Tehsil', 'Abhanpur Tehsil', 'Bhatapara Tehsil', 'Tilda Neora Tehsil'],
        assemblyMapping: {
          'Raipur City South': ['Raipur Sadar Tehsil', 'Civil Lines Ward Block'],
          'Raipur City North': ['Raipur North Tehsil', 'Devendra Nagar Block'],
          'Raipur City West': ['Gudhiyari Block', 'Kota Raipur Circle'],
          'Dharsiwa': ['Dharsiwa Tehsil', 'Birgaon Industrial Block'],
          'Arang': ['Arang Tehsil', 'Kharora Block'],
          'Abhanpur': ['Abhanpur Tehsil', 'Naya Raipur Block']
        }
      },
      {
        id: 'CG-02',
        name: 'Bilaspur',
        districts: ['Bilaspur', 'Mungeli'],
        assemblyConstituencies: ['Kota', 'Lormi', 'Mungeli', 'Takhatpur', 'Bilha', 'Bilaspur', 'Beltara', 'Masturi'],
        talukas: ['Bilaspur Tehsil', 'Bilha Tehsil', 'Kota Tehsil', 'Takhatpur Tehsil', 'Masturi Tehsil', 'Mungeli Tehsil'],
        assemblyMapping: {
          'Bilaspur': ['Bilaspur Sadar Tehsil', 'Torwa Circle'],
          'Kota': ['Kota Tehsil', 'Ratanpur Block', 'Belgahna Circle'],
          'Bilha': ['Bilha Tehsil', 'Bodri Block', 'Chakarbhatha Circle']
        }
      },
      {
        id: 'CG-03',
        name: 'Durg',
        districts: ['Durg', 'Bemetara'],
        assemblyConstituencies: ['Patan', 'Durg Rural', 'Durg City', 'Bhilai Nagar', 'Vaishali Nagar', 'Ahiwara', 'Saja', 'Bemetara', 'Nawagarh'],
        talukas: ['Durg Tehsil', 'Bhilai Tehsil', 'Patan Tehsil', 'Bemetara Tehsil', 'Dhamdha Tehsil'],
        assemblyMapping: {
          'Durg City': ['Durg Sadar Tehsil', 'Mohan Nagar Circle'],
          'Bhilai Nagar': ['Bhilai Township Block', 'Supela Ward'],
          'Vaishali Nagar': ['Vaishali Nagar Block', 'Kurud Ward'],
          'Patan': ['Patan Tehsil', 'Jamgaon Block']
        }
      }
    ]
  },
  {
    name: 'Goa',
    code: 'GA',
    type: 'state',
    themeColor: '#0891b2', // Cyan
    parliamentaryConstituencies: [
      {
        id: 'GA-01',
        name: 'North Goa',
        districts: ['North Goa'],
        assemblyConstituencies: ['Mandrem', 'Pernem', 'Bicholim', 'Tivim', 'Mapusa', 'Siolim', 'Saligao', 'Calangute', 'Porvorim', 'Aldona', 'Panaji', 'Taleigao', 'Santa Cruz', 'St. Andre', 'Cumbarjua'],
        talukas: ['Tiswadi', 'Bardez', 'Pernem', 'Bicholim', 'Sattari'],
        assemblyMapping: {
          'Panaji': ['Tiswadi Taluka', 'Panaji Municipal Circle', 'Miramar Ward'],
          'Porvorim': ['Bardez Taluka', 'Porvorim Sub-District', 'Socorro Village Block'],
          'Mapusa': ['Bardez Taluka', 'Mapusa Municipal Block', 'Assagao Circle'],
          'Calangute': ['Bardez Taluka', 'Calangute Coastal Block', 'Candolim Circle'],
          'Pernem': ['Pernem Taluka', 'Morjim Block', 'Arambol Circle']
        }
      },
      {
        id: 'GA-02',
        name: 'South Goa',
        districts: ['South Goa'],
        assemblyConstituencies: ['Ponda', 'Siroda', 'Marcaim', 'Mormugao', 'Vasco Da Gama', 'Dabolim', 'Cortalim', 'Nuvem', 'Curtorim', 'Fatorda', 'Margao', 'Benaulim', 'Navelim', 'Cuncolim', 'Velim', 'Quepem', 'Curchorem', 'Sanvordem', 'Sanguem', 'Canacona'],
        talukas: ['Salcete', 'Mormugao', 'Ponda', 'Quepem', 'Canacona', 'Sanguem', 'Dharbandora'],
        assemblyMapping: {
          'Margao': ['Salcete Taluka', 'Margao Town Circle', 'Aquem Ward'],
          'Fatorda': ['Salcete Taluka', 'Fatorda Block'],
          'Vasco Da Gama': ['Mormugao Taluka', 'Vasco Port Area', 'Baina Ward'],
          'Ponda': ['Ponda Taluka', 'Ponda Municipal Block', 'Bandora Circle'],
          'Canacona': ['Canacona Taluka', 'Palolem Coastal Block', 'Poinguinim Circle']
        }
      }
    ]
  },
  {
    name: 'Gujarat',
    code: 'GJ',
    type: 'state',
    themeColor: '#047857', // Forest Emerald
    parliamentaryConstituencies: [
      {
        id: 'GJ-01',
        name: 'Ahmedabad West',
        districts: ['Ahmedabad'],
        assemblyConstituencies: ['Ellisbridge', 'Amraiwadi', 'Dariapur', 'Jamalpur-Khadia', 'Maninagar', 'Danilimda', 'Asarwa'],
        talukas: ['Ahmedabad City Taluka', 'Daskroi Taluka', 'Sabarmati Ward', 'Maninagar Ward'],
        assemblyMapping: {
          'Maninagar': ['Ahmedabad City Taluka', 'Maninagar Ward Circle', 'Kankaria Block'],
          'Ellisbridge': ['Ellisbridge Ward Circle', 'Paldi Block', 'Navrangpura Circle'],
          'Dariapur': ['Central Zone Taluka', 'Dariapur Kot Circle'],
          'Jamalpur-Khadia': ['Khadia Old City Circle', 'Jamalpur Block'],
          'Danilimda': ['Danilimda Taluka', 'Behrampura Block'],
          'Asarwa': ['Asarwa Taluka', 'Civil Hospital Block']
        }
      },
      {
        id: 'GJ-02',
        name: 'Surat',
        districts: ['Surat'],
        assemblyConstituencies: ['Olpad', 'Surat Purva', 'Surat Uttar', 'Varachha Road', 'Karanj', 'Katargam', 'Surat Paschim'],
        talukas: ['Surat City Taluka', 'Choryasi Taluka', 'Olpad Taluka', 'Katargam Circle'],
        assemblyMapping: {
          'Katargam': ['Katargam Taluka', 'Gotalawadi Diamond Circle'],
          'Varachha Road': ['Varachha Taluka', 'Mini Bazar Diamond Park Block'],
          'Surat Paschim': ['Athwa Taluka', 'Adajan Circle', 'Rander Block'],
          'Olpad': ['Olpad Taluka', 'Sayan Block', 'Kim Circle']
        }
      },
      {
        id: 'GJ-03',
        name: 'Vadodara',
        districts: ['Vadodara'],
        assemblyConstituencies: ['Savli', 'Vaghodia', 'Vadodara City', 'Sayajigunj', 'Akota', 'Raopura', 'Manjalpur'],
        talukas: ['Vadodara City Taluka', 'Vadodara Rural Taluka', 'Savli Taluka', 'Vaghodia Taluka'],
        assemblyMapping: {
          'Sayajigunj': ['Vadodara Urban Taluka', 'Alkapuri Circle', 'University Ward'],
          'Akota': ['Akota Taluka', 'Mujmahuda Ward'],
          'Raopura': ['Raopura Central Taluka', 'Mandvi Gate Circle'],
          'Manjalpur': ['Manjalpur Taluka', 'Makarpura GIDC Block']
        }
      },
      {
        id: 'GJ-04',
        name: 'Rajkot',
        districts: ['Rajkot'],
        assemblyConstituencies: ['Tankara', 'Wankaner', 'Rajkot East', 'Rajkot West', 'Rajkot South', 'Rajkot Rural', 'Jasdan'],
        talukas: ['Rajkot Taluka', 'Lodhika Taluka', 'Kotda Sangani Taluka', 'Jasdan Taluka'],
        assemblyMapping: {
          'Rajkot West': ['Rajkot City West Circle', 'Kalawad Road Block', 'University Road Circle'],
          'Rajkot East': ['Rajkot City East Circle', 'Aji GIDC Block'],
          'Rajkot South': ['Rajkot City South Circle', 'Bhakti Nagar Circle']
        }
      }
    ]
  },
  {
    name: 'Haryana',
    code: 'HR',
    type: 'state',
    themeColor: '#ca8a04', // Golden
    parliamentaryConstituencies: [
      {
        id: 'HR-01',
        name: 'Gurgaon',
        districts: ['Gurugram', 'Rewari', 'Nuh'],
        assemblyConstituencies: ['Bawal', 'Rewari', 'Pataudi', 'Badshahpur', 'Gurgaon', 'Sohna', 'Nuh', 'Ferozepur Jhirka', 'Punahana'],
        talukas: ['Gurugram Tehsil', 'Badshahpur Sub-Tehsil', 'Wazirabad Tehsil', 'Sohna Tehsil', 'Pataudi Tehsil', 'Manesar Tehsil'],
        assemblyMapping: {
          'Gurgaon': ['Gurugram Tehsil', 'Cyber City Block', 'DLF Phase Circle', 'Sector 14 Block'],
          'Badshahpur': ['Badshahpur Tehsil', 'Golf Course Ext Block', 'Sohna Road Circle'],
          'Sohna': ['Sohna Tehsil', 'Damdama Block'],
          'Pataudi': ['Pataudi Tehsil', 'Farrukhnagar Block', 'Haily Mandi Circle'],
          'Rewari': ['Rewari Tehsil', 'Bawal Sub-Tehsil']
        }
      },
      {
        id: 'HR-02',
        name: 'Faridabad',
        districts: ['Faridabad', 'Palwal'],
        assemblyConstituencies: ['Hathin', 'Hodal', 'Palwal', 'Prithla', 'Faridabad NIT', 'Badkhal', 'Ballabhgarh', 'Faridabad', 'Tigaon'],
        talukas: ['Faridabad Tehsil', 'Ballabhgarh Tehsil', 'Badkhal Tehsil', 'Palwal Tehsil', 'Hathin Tehsil'],
        assemblyMapping: {
          'Faridabad': ['Faridabad Sadar Tehsil', 'Old Faridabad Sector Circle'],
          'Faridabad NIT': ['NIT Faridabad Circle', 'Neelam Bata Road Block'],
          'Ballabhgarh': ['Ballabhgarh Tehsil', 'Chhainsa Block'],
          'Badkhal': ['Badkhal Tehsil', 'Surajkund Block']
        }
      },
      {
        id: 'HR-03',
        name: 'Karnal',
        districts: ['Karnal', 'Panipat'],
        assemblyConstituencies: ['Gharaunda', 'Assandh', 'Indri', 'Karnal', 'Nilokheri', 'Panipat Rural', 'Panipat City', 'Israna', 'Samalkha'],
        talukas: ['Karnal Tehsil', 'Gharaunda Tehsil', 'Indri Tehsil', 'Panipat Tehsil', 'Samalkha Tehsil'],
        assemblyMapping: {
          'Karnal': ['Karnal Sadar Tehsil', 'Model Town Ward Block', 'Kunjpura Circle'],
          'Panipat City': ['Panipat Tehsil', 'Textile Hub Industrial Block'],
          'Gharaunda': ['Gharaunda Tehsil', 'Kohand Circle']
        }
      }
    ]
  },
  {
    name: 'Himachal Pradesh',
    code: 'HP',
    type: 'state',
    themeColor: '#0284c7', // Sky Blue
    parliamentaryConstituencies: [
      {
        id: 'HP-01',
        name: 'Shimla',
        districts: ['Shimla', 'Solan', 'Sirmaur'],
        assemblyConstituencies: ['Arki', 'Nalagarh', 'Doon', 'Solan', 'Kasauli', 'Pachhad', 'Nahan', 'Sri Renukaji', 'Paonta Sahib', 'Shillai', 'Chopal', 'Theog', 'Kasumpti', 'Shimla', 'Shimla Rural', 'Jubbal-Kotkhai', 'Rohru'],
        talukas: ['Shimla Urban Tehsil', 'Shimla Rural Tehsil', 'Solan Tehsil', 'Nalagarh Tehsil', 'Nahan Tehsil', 'Paonta Sahib Tehsil', 'Theog Tehsil'],
        assemblyMapping: {
          'Shimla': ['Shimla Urban Tehsil', 'Mall Road Circle', 'Chotta Shimla Ward', 'Sanjauli Block'],
          'Shimla Rural': ['Shimla Rural Tehsil', 'Mashobra Block', 'Totu Sub-Tehsil'],
          'Solan': ['Solan Tehsil', 'Kandaghat Sub-Tehsil'],
          'Nalagarh': ['Nalagarh Tehsil', 'Baddi Barotiwala Industrial Area'],
          'Paonta Sahib': ['Paonta Sahib Tehsil', 'Majra Sub-Tehsil']
        }
      },
      {
        id: 'HP-02',
        name: 'Kangra',
        districts: ['Kangra', 'Chamba'],
        assemblyConstituencies: ['Churah', 'Chamba', 'Dalhousie', 'Bhattiyat', 'Nurpur', 'Indora', 'Fatehpur', 'Jawali', 'Jwalamukhi', 'Jaisinghpur', 'Sullah', 'Nagrota', 'Kangra', 'Shahpur', 'Dharamshala', 'Palampur'],
        talukas: ['Dharamshala Tehsil', 'Kangra Tehsil', 'Palampur Tehsil', 'Nurpur Tehsil', 'Chamba Tehsil'],
        assemblyMapping: {
          'Dharamshala': ['Dharamshala Tehsil', 'McLeod Ganj Circle', 'Kotwali Bazar Block'],
          'Kangra': ['Kangra Tehsil', 'Nagrota Bagwan Sub-Tehsil'],
          'Palampur': ['Palampur Tehsil', 'Baijnath Sub-Tehsil']
        }
      },
      {
        id: 'HP-03',
        name: 'Mandi',
        districts: ['Mandi', 'Kullu', 'Kinnaur', 'Lahaul and Spiti'],
        assemblyConstituencies: ['Bharti', 'Anni', 'Karsog', 'Sundernagar', 'Nachan', 'Seraj', 'Darang', 'Jogindernagar', 'Mandi', 'Balh', 'Sarkaghat', 'Manali', 'Kullu', 'Banjar', 'Lahaul and Spiti', 'Kinnaur'],
        talukas: ['Mandi Sadar Tehsil', 'Sundernagar Tehsil', 'Kullu Tehsil', 'Manali Tehsil', 'Keylong Tehsil', 'Kalpa Tehsil'],
        assemblyMapping: {
          'Mandi': ['Mandi Sadar Tehsil', 'Saigaloo Block'],
          'Manali': ['Manali Tehsil', 'Vashisht Circle', 'Naggar Block'],
          'Kullu': ['Kullu Tehsil', 'Bhuntar Sub-Tehsil']
        }
      }
    ]
  },
  {
    name: 'Jharkhand',
    code: 'JH',
    type: 'state',
    themeColor: '#15803d', // Green
    parliamentaryConstituencies: [
      {
        id: 'JH-01',
        name: 'Ranchi',
        districts: ['Ranchi', 'Saraikela Kharsawan'],
        assemblyConstituencies: ['Ichagarh', 'Silli', 'Khijri', 'Ranchi', 'Hatia', 'Kanke'],
        talukas: ['Ranchi Sadar Block', 'Kanke Block', 'Namkum Block', 'Ormanjhi Block', 'Ratu Block', 'Nagri Block'],
        assemblyMapping: {
          'Ranchi': ['Ranchi Sadar Circle', 'Harmu Ward', 'Main Road Circle'],
          'Hatia': ['Hatia Sub-Division', 'Namkum Block', 'Tupudana Industrial Area'],
          'Kanke': ['Kanke Block', 'Birsa Agricultural Circle'],
          'Khijri': ['Khijri Block', 'Tatisilwai Block']
        }
      },
      {
        id: 'JH-02',
        name: 'Jamshedpur',
        districts: ['East Singhbhum'],
        assemblyConstituencies: ['Baharagora', 'Ghatsila', 'Potka', 'Jugsalai', 'Jamshedpur East', 'Jamshedpur West'],
        talukas: ['Golmuri-cum-Jugsalai Block', 'Potka Block', 'Ghatshila Block', 'Baharagora Block', 'Dhalbhumgarh Block'],
        assemblyMapping: {
          'Jamshedpur East': ['Telco Circle', 'Bistupur Ward', 'Golmuri Block'],
          'Jamshedpur West': ['Kadma Circle', 'Sonari Ward', 'Sakchi Block'],
          'Jugsalai': ['Jugsalai Municipality Block', 'Bagbera Circle']
        }
      },
      {
        id: 'JH-03',
        name: 'Dhanbad',
        districts: ['Dhanbad', 'Bokaro'],
        assemblyConstituencies: ['Sindri', 'Nirsa', 'Dhanbad', 'Jharia', 'Tundi', 'Baghmara', 'Chandankiyari', 'Bokaro'],
        talukas: ['Dhanbad Block', 'Jharia Block', 'Govindpur Block', 'Baghmara Block', 'Chas Block'],
        assemblyMapping: {
          'Dhanbad': ['Dhanbad Sadar Block', 'Govindpur Circle', 'Bank More Circle'],
          'Jharia': ['Jharia Colliery Block', 'Lodna Circle'],
          'Bokaro': ['Chas Tehsil', 'Bokaro Steel City Block']
        }
      }
    ]
  },
  {
    name: 'Karnataka',
    code: 'KA',
    type: 'state',
    themeColor: '#0284c7', // Sky Blue
    parliamentaryConstituencies: [
      {
        id: 'KA-01',
        name: 'Bangalore South',
        districts: ['Bengaluru Urban'],
        assemblyConstituencies: ['Govindraj Nagar', 'Vijay Nagar', 'Chickpet', 'Basavanagudi', 'Padmanabha Nagar', 'B.T.M. Layout', 'Jayanagar', 'Bommanahalli'],
        talukas: ['Bangalore South Taluk', 'Bangalore North Taluk', 'Anekal Taluk'],
        assemblyMapping: {
          'Jayanagar': ['Bangalore South Taluk', 'Jayanagar 4th Block Circle', 'JP Nagar Ward'],
          'Basavanagudi': ['Basavanagudi Circle', 'Gandhi Bazaar Ward', 'Hanumanthnagar Block'],
          'B.T.M. Layout': ['BTM Layout Sub-Division', 'Tavarekere Ward', 'Madiwala Block'],
          'Bommanahalli': ['Bommanahalli Taluk', 'HSR Layout Ward', 'Begur Block'],
          'Chickpet': ['Chickpet Circle', 'Cottonpet Ward'],
          'Padmanabha Nagar': ['Padmanabhanagar Circle', 'Banashankari 2nd Stage Block'],
          'Vijay Nagar': ['Vijayanagar Circle', 'RPC Layout Ward'],
          'Govindraj Nagar': ['Govindrajnagar Circle', 'Prashanth Nagar Ward']
        }
      },
      {
        id: 'KA-02',
        name: 'Bangalore Central',
        districts: ['Bengaluru Urban'],
        assemblyConstituencies: ['Sarvagnanagar', 'C. V. Raman Nagar', 'Shivajinagar', 'Shanti Nagar', 'Gandhi Nagar', 'Rajaji Nagar', 'Chamrajpet'],
        talukas: ['Bangalore East Taluk', 'Bangalore Central Taluk'],
        assemblyMapping: {
          'Shivajinagar': ['Bangalore Central Taluk', 'Commercial Street Circle', 'Tasker Town Ward'],
          'Shanti Nagar': ['Shantinagar Circle', 'Richmond Town Ward', 'Domlur Block'],
          'C. V. Raman Nagar': ['CV Raman Nagar Taluk', 'Indiranagar Ward', 'HAL Airport Block'],
          'Sarvagnanagar': ['Sarvagnanagar Taluk', 'Kalyan Nagar Ward', 'Kammanahalli Block'],
          'Rajaji Nagar': ['Rajajinagar Circle', 'Mahalakshmi Layout Block'],
          'Gandhi Nagar': ['Gandhinagar Central Circle', 'Majestic Ward'],
          'Chamrajpet': ['Chamrajpet Circle', 'Kalasipalya Ward']
        }
      },
      {
        id: 'KA-03',
        name: 'Bangalore Rural',
        districts: ['Bengaluru Rural', 'Ramanagara'],
        assemblyConstituencies: ['Kunigal', 'Rajarajeshwarinagar', 'Bangalore South Rural', 'Anekal', 'Magadi', 'Ramanagaram', 'Kanakapura', 'Channapatna'],
        talukas: ['Kanakapura Taluk', 'Ramanagara Taluk', 'Channapatna Taluk', 'Magadi Taluk', 'Anekal Taluk', 'Nelamangala Taluk'],
        assemblyMapping: {
          'Kanakapura': ['Kanakapura Taluk', 'Harohalli Industrial Block', 'Maralawadi Circle'],
          'Ramanagaram': ['Ramanagara Taluk', 'Bidadi Industrial Block', 'Kailancha Circle'],
          'Channapatna': ['Channapatna Taluk', 'Toy Town Industrial Block'],
          'Anekal': ['Anekal Taluk', 'Electronic City Phase 1 & 2', 'Jigani Industrial Block'],
          'Magadi': ['Magadi Taluk', 'Kudur Circle']
        }
      },
      {
        id: 'KA-04',
        name: 'Mysore',
        districts: ['Mysuru', 'Kodagu'],
        assemblyConstituencies: ['Madikeri', 'Virajpet', 'Piriyapatna', 'Hunsur', 'Chamundeshwari', 'Krishnaraja', 'Chamaraja', 'Narasimharaja'],
        talukas: ['Mysuru Taluk', 'Hunsur Taluk', 'Nanjangud Taluk', 'T. Narasipura Taluk', 'Piriyapatna Taluk', 'Madikeri Taluk', 'Virajpet Taluk'],
        assemblyMapping: {
          'Chamundeshwari': ['Mysuru Taluk', 'Chamundi Hill Circle', 'Jayapura Block'],
          'Krishnaraja': ['Krishnaraja Ward Circle', 'Kuvempunagar Block'],
          'Chamaraja': ['Chamaraja Ward Circle', 'Saraswathipuram Block'],
          'Narasimharaja': ['Narasimharaja Ward Circle', 'Bannimantap Block'],
          'Hunsur': ['Hunsur Taluk', 'Bilikere Circle'],
          'Madikeri': ['Madikeri Taluk', 'Suntikoppa Block']
        }
      },
      {
        id: 'KA-05',
        name: 'Dharwad',
        districts: ['Dharwad'],
        assemblyConstituencies: ['Navalgund', 'Kundgol', 'Dharwad', 'Hubli-Dharwad East', 'Hubli-Dharwad Central', 'Hubli-Dharwad West', 'Kalghatgi', 'Shiggaon'],
        talukas: ['Dharwad Taluk', 'Hubli Urban Taluk', 'Hubli Rural Taluk', 'Navalgund Taluk', 'Kundgol Taluk', 'Kalghatgi Taluk'],
        assemblyMapping: {
          'Hubli-Dharwad Central': ['Hubli Urban Taluk', 'Gokul Road Industrial Block', 'Koppikar Circle'],
          'Hubli-Dharwad West': ['Hubli Urban Taluk', 'Unkal Lake Ward', 'Vidyanagar Block'],
          'Dharwad': ['Dharwad Sadar Taluk', 'Saptapur Circle', 'Kelgerie Block'],
          'Navalgund': ['Navalgund Taluk', 'Alnavar Sub-Taluk']
        }
      },
      {
        id: 'KA-06',
        name: 'Dakshina Kannada',
        districts: ['Dakshina Kannada'],
        assemblyConstituencies: ['Belthangady', 'Moodabidri', 'Mangalore City North', 'Mangalore City South', 'Mangalore', 'Bantval', 'Puttur', 'Sullia'],
        talukas: ['Mangaluru Taluk', 'Bantwal Taluk', 'Puttur Taluk', 'Belthangady Taluk', 'Sullia Taluk', 'Moodabidri Taluk', 'Kadaba Taluk'],
        assemblyMapping: {
          'Mangalore City South': ['Mangaluru Taluk', 'Hampankatta Ward Circle', 'Kadri Block', 'Pandeshwar Circle'],
          'Mangalore City North': ['Mangaluru Taluk', 'Kavoor Block', 'Surathkal Port Circle', 'Panambur Block'],
          'Puttur': ['Puttur Taluk', 'Uppinangady Circle'],
          'Bantval': ['Bantwal Taluk', 'B.C. Road Industrial Block']
        }
      }
    ]
  },
  {
    name: 'Kerala',
    code: 'KL',
    type: 'state',
    themeColor: '#15803d', // Green
    parliamentaryConstituencies: [
      {
        id: 'KL-01',
        name: 'Ernakulam',
        districts: ['Ernakulam'],
        assemblyConstituencies: ['Paravur', 'Vypen', 'Kochi', 'Thrippunithura', 'Ernakulam', 'Thrikkakara', 'Kalamassery'],
        talukas: ['Kanayannur Taluk', 'Kochi Taluk', 'Aluva Taluk', 'Paravur Taluk', 'Kunnathunad Taluk'],
        assemblyMapping: {
          'Ernakulam': ['Kanayannur Taluk', 'Marine Drive Circle', 'MG Road Ward', 'Palarivattom Block'],
          'Kochi': ['Kochi Taluk', 'Fort Kochi Heritage Block', 'Mattancherry Circle'],
          'Thrikkakara': ['Kanayannur Taluk', 'Infopark Kakkanad Block', 'SmartCity Sub-District'],
          'Kalamassery': ['Kanayannur Taluk', 'Kalamassery Industrial Belt', 'Eloor Block'],
          'Thrippunithura': ['Kanayannur Taluk', 'Hill Palace Block', 'Maradu Circle']
        }
      },
      {
        id: 'KL-02',
        name: 'Thiruvananthapuram',
        districts: ['Thiruvananthapuram'],
        assemblyConstituencies: ['Kazhakoottam', 'Vattiyoorkavu', 'Thiruvananthapuram', 'Nemom', 'Parassala', 'Kovalam', 'Neyyattinkara'],
        talukas: ['Thiruvananthapuram Taluk', 'Neyyattinkara Taluk', 'Nedumangad Taluk', 'Chirayinkeezhu Taluk'],
        assemblyMapping: {
          'Thiruvananthapuram': ['Thiruvananthapuram Taluk', 'Palayam Circle', 'Statue Ward', 'Pettah Block'],
          'Kazhakoottam': ['Thiruvananthapuram Taluk', 'Technopark IT Corridor', 'Kariavattom Block'],
          'Kovalam': ['Neyyattinkara Taluk', 'Vizhinjam Port Block', 'Kovalam Coastal Circle'],
          'Nemom': ['Thiruvananthapuram Taluk', 'Pravachambalam Block']
        }
      },
      {
        id: 'KL-03',
        name: 'Kozhikode',
        districts: ['Kozhikode'],
        assemblyConstituencies: ['Balusseri', 'Elathur', 'Kozhikode North', 'Kozhikode South', 'Beypore', 'Kunnamangalam', 'Koduvally'],
        talukas: ['Kozhikode Taluk', 'Thamarassery Taluk', 'Koyilandy Taluk', 'Vadakara Taluk'],
        assemblyMapping: {
          'Kozhikode South': ['Kozhikode Taluk', 'Mananchira Square Circle', 'Mavoor Road Block'],
          'Beypore': ['Kozhikode Taluk', 'Beypore Port Block', 'Feroke Circle'],
          'Kunnamangalam': ['Kozhikode Taluk', 'IIM Kozhikode Campus Block', 'Pantheeramkavu Circle']
        }
      }
    ]
  },
  {
    name: 'Madhya Pradesh',
    code: 'MP',
    type: 'state',
    themeColor: '#c2410c', // Rust
    parliamentaryConstituencies: [
      {
        id: 'MP-01',
        name: 'Bhopal',
        districts: ['Bhopal', 'Sehore'],
        assemblyConstituencies: ['Berasia', 'Bhopal Uttar', 'Narela', 'Bhopal Dakshin-Paschim', 'Bhopal Madhya', 'Govindpura', 'Huzur', 'Sehore'],
        talukas: ['Huzur Tehsil', 'Berasia Tehsil', 'Kolar Tehsil', 'Sehore Tehsil'],
        assemblyMapping: {
          'Bhopal Madhya': ['Huzur Tehsil', 'New Market Circle', 'Arera Colony Ward'],
          'Govindpura': ['Huzur Tehsil', 'BHEL Industrial Township', 'Indrapuri Block'],
          'Narela': ['Huzur Tehsil', 'Karond Circle', 'Bhanpur Block'],
          'Huzur': ['Kolar Tehsil', 'Bairagarh Circle']
        }
      },
      {
        id: 'MP-02',
        name: 'Indore',
        districts: ['Indore'],
        assemblyConstituencies: ['Depalpur', 'Indore-1', 'Indore-2', 'Indore-3', 'Indore-4', 'Indore-5', 'Rau', 'Sanwer'],
        talukas: ['Indore Tehsil', 'Depalpur Tehsil', 'Sanwer Tehsil', 'Mhow Tehsil', 'Hatod Tehsil'],
        assemblyMapping: {
          'Indore-3': ['Indore Central Tehsil', 'Rajwada Heritage Circle', 'Sarafa Ward'],
          'Indore-5': ['Indore Tehsil', 'Vijay Nagar IT Corridor', 'Palasia Block'],
          'Rau': ['Indore Tehsil', 'Rau Industrial Belt', 'Silicon City Ward'],
          'Sanwer': ['Sanwer Tehsil', 'Dhamnod Circle']
        }
      },
      {
        id: 'MP-03',
        name: 'Gwalior',
        districts: ['Gwalior'],
        assemblyConstituencies: ['Gwalior Rural', 'Gwalior', 'Gwalior East', 'Gwalior South', 'Bhitarwar', 'Dabra'],
        talukas: ['Gwalior Tehsil', 'Dabra Tehsil', 'Bhitarwar Tehsil', 'Chinore Tehsil'],
        assemblyMapping: {
          'Gwalior': ['Gwalior Tehsil', 'Fort Circle', 'Hazira Block'],
          'Gwalior East': ['Gwalior Tehsil', 'City Centre Circle', 'Morar Block'],
          'Dabra': ['Dabra Tehsil', 'Pichhore Block']
        }
      }
    ]
  },
  {
    name: 'Maharashtra',
    code: 'MH',
    type: 'state',
    themeColor: '#ea580c', // Orange
    parliamentaryConstituencies: [
      {
        id: 'MH-01',
        name: 'Mumbai South',
        districts: ['Mumbai City'],
        assemblyConstituencies: ['Worli', 'Shivadi', 'Byculla', 'Malabar Hill', 'Mumbadevi', 'Colaba'],
        talukas: ['Colaba Taluka', 'Malabar Hill Taluka', 'Byculla Taluka', 'Fort Ward', 'Girgaon Ward'],
        assemblyMapping: {
          'Colaba': ['Colaba Taluka', 'Cuffe Parade Ward', 'Nariman Point Financial District'],
          'Malabar Hill': ['Malabar Hill Taluka', 'Walkeshwar Circle', 'Breach Candy Ward'],
          'Worli': ['Worli Taluka', 'Worli Seaface Block', 'Lower Parel Business District'],
          'Byculla': ['Byculla Taluka', 'Mazgaon Docks Ward', 'Nagpada Circle'],
          'Mumbadevi': ['Mumbadevi Taluka', 'Zaveri Bazaar Jewelry Cluster', 'Bhuleshwar Ward'],
          'Shivadi': ['Shivadi Taluka', 'Cotton Green Ward', 'Wadala Block']
        }
      },
      {
        id: 'MH-02',
        name: 'Pune',
        districts: ['Pune'],
        assemblyConstituencies: ['Vadgaon Sheri', 'Shivajinagar', 'Kothrud', 'Parvati', 'Pune Cantonment', 'Kasba Peth'],
        talukas: ['Pune City Taluka', 'Haveli Taluka', 'Maval Taluka', 'Mulshi Taluka'],
        assemblyMapping: {
          'Shivajinagar': ['Pune City Taluka', 'FC Road Circle', 'Aundh Ward', 'Model Colony'],
          'Kothrud': ['Pune City Taluka', 'Kothrud Industrial Belt', 'Bavdhan Block', 'Karve Nagar'],
          'Vadgaon Sheri': ['Haveli Taluka', 'Kalyani Nagar IT Park', 'Viman Nagar', 'Kharadi EON Free Zone'],
          'Parvati': ['Pune City Taluka', 'Sahakar Nagar Circle', 'Swargate Ward'],
          'Kasba Peth': ['Pune City Taluka', 'Shaniwar Peth Circle', 'Budhwar Peth Ward']
        }
      },
      {
        id: 'MH-03',
        name: 'Nagpur',
        districts: ['Nagpur'],
        assemblyConstituencies: ['Nagpur South West', 'Nagpur South', 'Nagpur East', 'Nagpur Central', 'Nagpur West', 'Nagpur North'],
        talukas: ['Nagpur Urban Taluka', 'Nagpur Rural Taluka', 'Kamptee Taluka', 'Hingna Taluka'],
        assemblyMapping: {
          'Nagpur South West': ['Nagpur Urban Taluka', 'MIHAN SEZ Corridor', 'Pratap Nagar Block'],
          'Nagpur Central': ['Nagpur Urban Taluka', 'Itwari Market Circle', 'Gandhibagh Ward'],
          'Nagpur West': ['Nagpur Urban Taluka', 'Dharampeth Circle', 'Civil Lines Ward']
        }
      },
      {
        id: 'MH-04',
        name: 'Thane',
        districts: ['Thane'],
        assemblyConstituencies: ['Mira Bhayandar', 'Kopri-Pachpakhadi', 'Pratap Sarnaik Ovala-Majiwada', 'Thane', 'Airoli', 'Belapur'],
        talukas: ['Thane Taluka', 'Mira-Bhayandar Taluka', 'Navi Mumbai Urban Area'],
        assemblyMapping: {
          'Thane': ['Thane Taluka', 'Naupada Circle', 'Pachpakhadi Ward'],
          'Belapur': ['Navi Mumbai Urban Area', 'CBD Belapur Financial Hub', 'Nerul Block'],
          'Airoli': ['Navi Mumbai Urban Area', 'Airoli Mindspace Tech Park', 'Ghansoli Block']
        }
      }
    ]
  },
  {
    name: 'Manipur',
    code: 'MN',
    type: 'state',
    themeColor: '#7c3aed', // Purple
    parliamentaryConstituencies: [
      {
        id: 'MN-01',
        name: 'Inner Manipur',
        districts: ['Imphal West', 'Imphal East', 'Bishnupur', 'Thoubal'],
        assemblyConstituencies: ['Khundrakpam', 'Heingang', 'Khurai', 'Kshetrigao', 'Thongju', 'Keirao', 'Andro', 'Lamlai', 'Thangmeiband', 'Uripok', 'Sagolband', 'Keishamthong', 'Singjamei', 'Yaiskul', 'Wangkhei'],
        talukas: ['Imphal West Sub-Division', 'Lamphelpat Circle', 'Porompat Sub-Division', 'Bishnupur Sub-Division', 'Thoubal Sub-Division'],
        assemblyMapping: {
          'Keishamthong': ['Imphal West Sub-Division', 'Keishamthong Bazar Circle'],
          'Uripok': ['Lamphelpat Circle', 'Uripok Tourangbam Leikai'],
          'Heingang': ['Porompat Sub-Division', 'Heingang Block'],
          'Singjamei': ['Imphal West Sub-Division', 'Singjamei Bazar Ward']
        }
      },
      {
        id: 'MN-02',
        name: 'Outer Manipur',
        districts: ['Churachandpur', 'Senapati', 'Ukhrul', 'Chandel', 'Tamenglong'],
        assemblyConstituencies: ['Churachandpur', 'Saikot', 'Singhat', 'Ukhrul', 'Chingai', 'Senapati', 'Mao', 'Karong', 'Tamenglong', 'Chandel'],
        talukas: ['Churachandpur Sub-Division', 'Ukhrul Sub-Division', 'Senapati Sub-Division', 'Chandel Sub-Division'],
        assemblyMapping: {
          'Churachandpur': ['Churachandpur Sub-Division', 'Tuibong Block'],
          'Ukhrul': ['Ukhrul Sub-Division', 'Hunphun Block'],
          'Senapati': ['Senapati Sub-Division', 'Mao-Maram Block']
        }
      }
    ]
  },
  {
    name: 'Meghalaya',
    code: 'ML',
    type: 'state',
    themeColor: '#059669', // Emerald
    parliamentaryConstituencies: [
      {
        id: 'ML-01',
        name: 'Shillong',
        districts: ['East Khasi Hills', 'West Khasi Hills', 'Ri Bhoi', 'West Jaintia Hills', 'East Jaintia Hills'],
        assemblyConstituencies: ['Nartiang', 'Jowai', 'Raliang', 'Mowkaiaw', 'Sutnga Saipung', 'Khliehriat', 'Amlarem', 'Mawhati', 'Nongpoh', 'Jirang', 'Umsning', 'Umroi', 'Mawryngkneng', 'Pynthorumkhrah', 'Mawlai', 'East Shillong', 'North Shillong', 'West Shillong', 'South Shillong'],
        talukas: ['Mylliem C&RD Block', 'Mawkynrew C&RD Block', 'Umling C&RD Block', 'Thadlaskein C&RD Block'],
        assemblyMapping: {
          'East Shillong': ['Mylliem C&RD Block', 'Laitumkhrah Circle', 'Malki Ward'],
          'North Shillong': ['Mylliem C&RD Block', 'Police Bazar Circle', 'Jail Road Ward'],
          'Nongpoh': ['Umling C&RD Block', 'Nongpoh Town Block'],
          'Jowai': ['Thadlaskein C&RD Block', 'Jowai Urban Circle']
        }
      },
      {
        id: 'ML-02',
        name: 'Tura',
        districts: ['West Garo Hills', 'East Garo Hills', 'South Garo Hills', 'North Garo Hills', 'South West Garo Hills'],
        assemblyConstituencies: ['Kharkutta', 'Mendipathar', 'Resubelpara', 'Bajengdoba', 'Songsak', 'Rongjeng', 'Williamnagar', 'Raksamgre', 'Tikrikilla', 'Phulbari', 'Rajabala', 'Selsella', 'Rongram', 'North Tura', 'South Tura', 'Gambegre', 'Dalu'],
        talukas: ['Rongram C&RD Block', 'Dalu C&RD Block', 'Samanda C&RD Block', 'Betasing C&RD Block'],
        assemblyMapping: {
          'South Tura': ['Rongram C&RD Block', 'Tura Town Circle', 'Araimile Ward'],
          'North Tura': ['Rongram C&RD Block', 'Chandmary Ward'],
          'Williamnagar': ['Samanda C&RD Block', 'Williamnagar Block']
        }
      }
    ]
  },
  {
    name: 'Mizoram',
    code: 'MZ',
    type: 'state',
    themeColor: '#0284c7', // Sky Blue
    parliamentaryConstituencies: [
      {
        id: 'MZ-01',
        name: 'Mizoram',
        districts: ['Aizawl', 'Lunglei', 'Champhai', 'Kolasib', 'Serchhip', 'Mamit', 'Lawngtlai', 'Siaha'],
        assemblyConstituencies: ['Hachhek', 'Dampa', 'Mamit', 'Tuirial', 'Kolasib', 'Serlui', 'Tuivawl', 'Chalfilh', 'Tawi', 'Aizawl North I', 'Aizawl North II', 'Aizawl North III', 'Aizawl East I', 'Aizawl East II', 'Aizawl West I', 'Aizawl West II', 'Aizawl West III', 'Aizawl South I', 'Aizawl South II', 'Aizawl South III', 'Lunglei North', 'Lunglei South', 'Champhai North', 'Champhai South'],
        talukas: ['Aizawl Sadar Tlangnuam Block', 'Thingsulthliah Block', 'Lunglei Block', 'Champhai Block', 'Kolasib Block'],
        assemblyMapping: {
          'Aizawl East I': ['Tlangnuam Block', 'Dawrpui Ward', 'Zarkawt Circle'],
          'Aizawl West I': ['Tlangnuam Block', 'Khatla Ward', 'Mission Veng Circle'],
          'Lunglei South': ['Lunglei Block', 'Venglai Ward'],
          'Champhai North': ['Champhai Block', 'Kahrawt Ward']
        }
      }
    ]
  },
  {
    name: 'Nagaland',
    code: 'NL',
    type: 'state',
    themeColor: '#d97706', // Amber
    parliamentaryConstituencies: [
      {
        id: 'NL-01',
        name: 'Nagaland',
        districts: ['Kohima', 'Dimapur', 'Mokokchung', 'Tuensang', 'Wokha', 'Zunheboto', 'Mon', 'Phek'],
        assemblyConstituencies: ['Dimapur I', 'Dimapur II', 'Dimapur III', 'Ghaspani I', 'Ghaspani II', 'Tening', 'Peren', 'Western Angami', 'Kohima Town', 'Northern Angami I', 'Northern Angami II', 'Tseminyu', 'Pughoboto', 'Southern Angami I', 'Southern Angami II', 'Mokokchung Town', 'Mon Town', 'Wokha', 'Zunheboto'],
        talukas: ['Kohima Sadar Circle', 'Dimapur Sadar Circle', 'Chumoukedima Circle', 'Mokokchung Circle', 'Wokha Circle'],
        assemblyMapping: {
          'Kohima Town': ['Kohima Sadar Circle', 'Midland Ward', 'PR Hill Ward'],
          'Dimapur I': ['Dimapur Sadar Circle', 'Hong Kong Market Circle', 'Duncan Bosti Ward'],
          'Dimapur II': ['Chumoukedima Circle', 'Purana Bazar Ward'],
          'Mokokchung Town': ['Mokokchung Circle', 'Ongpangkong Block']
        }
      }
    ]
  },
  {
    name: 'Odisha',
    code: 'OD',
    type: 'state',
    themeColor: '#0d9488', // Teal
    parliamentaryConstituencies: [
      {
        id: 'OD-01',
        name: 'Bhubaneswar',
        districts: ['Khurda', 'Cuttack'],
        assemblyConstituencies: ['Jayadev', 'Bhubaneswar Central', 'Bhubaneswar North', 'Ekamra Bhubaneswar', 'Jatni', 'Begunia', 'Khurda'],
        talukas: ['Bhubaneswar Tehsil', 'Jatni Tehsil', 'Khurda Tehsil', 'Balianta Tehsil', 'Balipatna Tehsil'],
        assemblyMapping: {
          'Bhubaneswar Central': ['Bhubaneswar Tehsil', 'Saheed Nagar Circle', 'Ashok Nagar Ward'],
          'Bhubaneswar North': ['Bhubaneswar Tehsil', 'Chandrasekharpur IT Zone', 'Patia Block', 'Infocity Ward'],
          'Ekamra Bhubaneswar': ['Bhubaneswar Tehsil', 'Old Town Heritage Circle', 'Lingaraj Temple Ward'],
          'Jatni': ['Jatni Tehsil', 'IIT Bhubaneswar Campus Block', 'Khordha Road Junction Circle']
        }
      },
      {
        id: 'OD-02',
        name: 'Cuttack',
        districts: ['Cuttack'],
        assemblyConstituencies: ['Barabati-Cuttack', 'Choudwar-Cuttack', 'Cuttack Sadar', 'Banki', 'Athagarh', 'Baramba', 'Khandapada'],
        talukas: ['Cuttack Sadar Tehsil', 'Choudwar Tehsil', 'Athagarh Tehsil', 'Banki Tehsil'],
        assemblyMapping: {
          'Barabati-Cuttack': ['Cuttack Sadar Tehsil', 'Buxi Bazaar Circle', 'Cantonment Ward'],
          'Choudwar-Cuttack': ['Choudwar Tehsil', 'Industrial Area Block']
        }
      },
      {
        id: 'OD-03',
        name: 'Puri',
        districts: ['Puri', 'Nayagarh'],
        assemblyConstituencies: ['Puri', 'Brahmagiri', 'Satyabadi', 'Pipili', 'Chilika', 'Ranpur', 'Nayagarh'],
        talukas: ['Puri Sadar Tehsil', 'Pipili Tehsil', 'Brahmagiri Tehsil', 'Krushnaprasad Tehsil'],
        assemblyMapping: {
          'Puri': ['Puri Sadar Tehsil', 'Grand Road Circle', 'Sea Beach Ward'],
          'Pipili': ['Pipili Tehsil', 'Applique Craft Cluster Block'],
          'Brahmagiri': ['Brahmagiri Tehsil', 'Alarnath Circle']
        }
      }
    ]
  },
  {
    name: 'Punjab',
    code: 'PB',
    type: 'state',
    themeColor: '#e11d48', // Crimson
    parliamentaryConstituencies: [
      {
        id: 'PB-01',
        name: 'Amritsar',
        districts: ['Amritsar'],
        assemblyConstituencies: ['Ajnala', 'Raja Sansi', 'Majitha', 'Amritsar North', 'Amritsar West', 'Amritsar Central', 'Amritsar East', 'Amritsar South', 'Attari'],
        talukas: ['Amritsar-I Tehsil', 'Amritsar-II Tehsil', 'Ajnala Tehsil', 'Baba Bakala Tehsil'],
        assemblyMapping: {
          'Amritsar Central': ['Amritsar-I Tehsil', 'Golden Temple Zone', 'Hall Gate Circle', 'Katras Ward'],
          'Amritsar North': ['Amritsar-II Tehsil', 'Mall Road Circle', 'Ranjit Avenue Ward'],
          'Raja Sansi': ['Amritsar-II Tehsil', 'Airport Environs Block'],
          'Attari': ['Amritsar-I Tehsil', 'Wagah Border Checkpoint Block']
        }
      },
      {
        id: 'PB-02',
        name: 'Ludhiana',
        districts: ['Ludhiana'],
        assemblyConstituencies: ['Ludhiana East', 'Ludhiana South', 'Atam Nagar', 'Ludhiana Central', 'Ludhiana West', 'Ludhiana North', 'Gill', 'Dakha', 'Jagraon'],
        talukas: ['Ludhiana East Tehsil', 'Ludhiana West Tehsil', 'Jagraon Tehsil', 'Khanna Tehsil'],
        assemblyMapping: {
          'Ludhiana West': ['Ludhiana West Tehsil', 'Sarabha Nagar Circle', 'Ferozepur Road Block'],
          'Ludhiana Central': ['Ludhiana East Tehsil', 'Clock Tower Circle', 'Chaura Bazaar Ward'],
          'Ludhiana South': ['Ludhiana East Tehsil', 'Focal Point Industrial Zone', 'Dhandari Kalan Block']
        }
      },
      {
        id: 'PB-03',
        name: 'Jalandhar',
        districts: ['Jalandhar'],
        assemblyConstituencies: ['Phillaur', 'Nakodar', 'Shahkot', 'Kartarpur', 'Jalandhar West', 'Jalandhar Central', 'Jalandhar North', 'Jalandhar Cantt', 'Adampur'],
        talukas: ['Jalandhar-I Tehsil', 'Jalandhar-II Tehsil', 'Phillaur Tehsil', 'Nakodar Tehsil'],
        assemblyMapping: {
          'Jalandhar Central': ['Jalandhar-I Tehsil', 'Model Town Ward', 'BMC Chowk Circle'],
          'Jalandhar Cantt': ['Jalandhar-I Tehsil', 'Cantonment Board Block'],
          'Jalandhar West': ['Jalandhar-II Tehsil', 'Leather Complex Basti Sheikh']
        }
      }
    ]
  },
  {
    name: 'Rajasthan',
    code: 'RJ',
    type: 'state',
    themeColor: '#b45309', // Terracotta
    parliamentaryConstituencies: [
      {
        id: 'RJ-01',
        name: 'Kota',
        districts: ['Kota', 'Bundi'],
        assemblyConstituencies: ['Keshoraipatan', 'Bundi', 'Pipalda', 'Sangod', 'Kota North', 'Kota South', 'Ladpura', 'Ramganj Mandi'],
        talukas: ['Ladpura Tehsil', 'Digod Tehsil', 'Sangod Tehsil', 'Ramganj Mandi Tehsil', 'Pipalda Tehsil', 'Bundi Tehsil', 'Keshoraipatan Tehsil'],
        assemblyMapping: {
          'Kota South': ['Ladpura Tehsil', 'Talwandi Coaching Hub', 'Mahaveer Nagar Circle', 'Vigyan Nagar Block', 'Indraprastha Industrial Area'],
          'Kota North': ['Ladpura Tehsil', 'Rampura Circle', 'Nayapura Ward', 'Bhimganj Mandi Block'],
          'Ladpura': ['Ladpura Tehsil', 'DCM Township', 'Ranpur RIICO Industrial Growth Centre'],
          'Ramganj Mandi': ['Ramganj Mandi Tehsil', 'Kota Stone Mining Cluster Block', 'Suket Circle'],
          'Bundi': ['Bundi Tehsil', 'Taragarh Fort Ward'],
          'Sangod': ['Sangod Tehsil', 'Kanwas Block']
        }
      },
      {
        id: 'RJ-02',
        name: 'Jaipur',
        districts: ['Jaipur'],
        assemblyConstituencies: ['Hawa Mahal', 'Vidhyadhar Nagar', 'Civil Lines', 'Kishanpole', 'Adarsh Nagar', 'Malviya Nagar', 'Sanganer', 'Bagru'],
        talukas: ['Jaipur Tehsil', 'Sanganer Tehsil', 'Amer Tehsil', 'Bassi Tehsil', 'Chaksu Tehsil'],
        assemblyMapping: {
          'Hawa Mahal': ['Jaipur Tehsil', 'Badi Chaupar Heritage Circle', 'Johari Bazaar Gems Cluster'],
          'Civil Lines': ['Jaipur Tehsil', 'Secretariat Ward', 'C-Scheme Business Hub'],
          'Malviya Nagar': ['Jaipur Tehsil', 'Malviya Industrial Area', 'Gaurav Tower Circle', 'Jagatpura Block'],
          'Sanganer': ['Sanganer Tehsil', 'Block Print Textile Cluster', 'Airport Enclave Ward'],
          'Vidhyadhar Nagar': ['Jaipur Tehsil', 'Vidyadhar Nagar Sector Circle', 'Murlipura Block']
        }
      },
      {
        id: 'RJ-03',
        name: 'Jodhpur',
        districts: ['Jodhpur'],
        assemblyConstituencies: ['Phalodi', 'Lohawat', 'Shergarh', 'Sardarpura', 'Jodhpur', 'Soorsagar', 'Luni', 'Pokaran'],
        talukas: ['Jodhpur Tehsil', 'Luni Tehsil', 'Bhopalgarh Tehsil', 'Bilara Tehsil', 'Phalodi Tehsil'],
        assemblyMapping: {
          'Sardarpura': ['Jodhpur Tehsil', 'Residency Road Circle', 'C-Road Ward'],
          'Jodhpur': ['Jodhpur Tehsil', 'Ghanta Ghar Clock Tower Circle', 'Ratanada Ward'],
          'Soorsagar': ['Jodhpur Tehsil', 'Pratap Nagar Block', 'Chopasni Housing Board']
        }
      },
      {
        id: 'RJ-04',
        name: 'Udaipur',
        districts: ['Udaipur', 'Dungarpur'],
        assemblyConstituencies: ['Gogunda', 'Jhadol', 'Kherwara', 'Udaipur Rural', 'Udaipur', 'Salumber', 'Dhariawad', 'Aspur'],
        talukas: ['Girwa Tehsil', 'Badgaon Tehsil', 'Mavli Tehsil', 'Salumbar Tehsil', 'Kherwara Tehsil'],
        assemblyMapping: {
          'Udaipur': ['Girwa Tehsil', 'City Palace Heritage Circle', 'Fateh Sagar Ward', 'Sukhadia Circle Ward'],
          'Udaipur Rural': ['Badgaon Tehsil', 'Sukher Marble Industrial Area', 'Bhuwana Block']
        }
      }
    ]
  },
  {
    name: 'Sikkim',
    code: 'SK',
    type: 'state',
    themeColor: '#059669', // Emerald
    parliamentaryConstituencies: [
      {
        id: 'SK-01',
        name: 'Sikkim',
        districts: ['Gangtok', 'Namchi', 'Mangan', 'Gyalshing', 'Pakyong', 'Soreng'],
        assemblyConstituencies: ['Yoksam-Tashiding', 'Yangthang', 'Maneybung-Dentam', 'Gyalshing-Barnyak', 'Rinchenpong', 'Daramdin', 'Soreng-Chakung', 'Salghari-Zoom', 'Barfung', 'Poklok-Kamrang', 'Namchi-Singhithang', 'Melli', 'Namthang-Rateypani', 'Temi-Namphing', 'Rangang-Yangang', 'Tumin-Lingee', 'Khamdong-Singtam', 'West Pendam', 'Rhenock', 'Chujachen', 'Gnathang-Machong', 'Namcheybung', 'Shyari', 'Martam-Rumtek', 'Upper Tadong', 'Arithang', 'Gangtok', 'Upper Burtuk', 'Kabi Lungchok', 'Djongu', 'Lachen Mangan'],
        talukas: ['Gangtok Sub-Division', 'Pakyong Sub-Division', 'Namchi Sub-Division', 'Mangan Sub-Division', 'Gyalshing Sub-Division'],
        assemblyMapping: {
          'Gangtok': ['Gangtok Sub-Division', 'MG Marg Commercial Ward', 'Deorali Circle'],
          'Arithang': ['Gangtok Sub-Division', 'Arithang Ward', 'Bhanu Path Circle'],
          'Upper Tadong': ['Gangtok Sub-Division', 'Tadong College Block', '5th Mile Circle'],
          'Namchi-Singhithang': ['Namchi Sub-Division', 'Namchi Central Circle', 'Char Dham Complex Block']
        }
      }
    ]
  },
  {
    name: 'Tamil Nadu',
    code: 'TN',
    type: 'state',
    themeColor: '#7c3aed', // Violet
    parliamentaryConstituencies: [
      {
        id: 'TN-01',
        name: 'Chennai South',
        districts: ['Chennai'],
        assemblyConstituencies: ['Virugambakkam', 'Saidapet', 'Thiyagarayanagar', 'Mylapore', 'Velachery', 'Shozhinganallur'],
        talukas: ['Mylapore Taluk', 'Guindy Taluk', 'Mambalam Taluk', 'Velachery Taluk', 'Sholinganallur Taluk'],
        assemblyMapping: {
          'Thiyagarayanagar': ['Mambalam Taluk', 'T. Nagar Panagal Park Shopping Hub', 'Pondy Bazaar Ward'],
          'Mylapore': ['Mylapore Taluk', 'Kapaleeshwarar Heritage Zone', 'San Thome Circle'],
          'Velachery': ['Velachery Taluk', 'Phoenix MarketCity Hub', 'Vijaya Nagar Circle'],
          'Shozhinganallur': ['Sholinganallur Taluk', 'OMR IT Expressway Corridor', 'ELCOT SEZ Block'],
          'Saidapet': ['Guindy Taluk', 'Saidapet Bazaar Circle', 'Little Mount Ward']
        }
      },
      {
        id: 'TN-02',
        name: 'Chennai Central',
        districts: ['Chennai'],
        assemblyConstituencies: ['Villivakkam', 'Egmore', 'Harbour', 'Chepauk-Thiruvallikeni', 'Thousand Lights', 'Anna Nagar'],
        talukas: ['Egmore Taluk', 'Ayanavaram Taluk', 'Purasawalkam Taluk', 'Aminjikarai Taluk'],
        assemblyMapping: {
          'Anna Nagar': ['Aminjikarai Taluk', 'Anna Nagar Roundtana', 'Shanti Colony Circle'],
          'Chepauk-Thiruvallikeni': ['Mylapore Taluk', 'Triplicane High Road', 'Chepauk Stadium Ward'],
          'Harbour': ['Fort-Tondiarpet Taluk', 'Parrys Corner Financial Hub', 'George Town Ward'],
          'Egmore': ['Egmore Taluk', 'Egmore Museum Ward', 'Poonamallee High Road Circle']
        }
      },
      {
        id: 'TN-03',
        name: 'Coimbatore',
        districts: ['Coimbatore'],
        assemblyConstituencies: ['Palladam', 'Sulur', 'Kavundampalayam', 'Coimbatore North', 'Coimbatore South', 'Singanallur'],
        talukas: ['Coimbatore North Taluk', 'Coimbatore South Taluk', 'Sulur Taluk', 'Annur Taluk', 'Madukkarai Taluk'],
        assemblyMapping: {
          'Coimbatore South': ['Coimbatore South Taluk', 'RS Puram Circle', 'Town Hall Ward', 'Gandhipuram Hub'],
          'Coimbatore North': ['Coimbatore North Taluk', 'Saibaba Colony Circle', 'Ganapathy Industrial Area'],
          'Singanallur': ['Coimbatore South Taluk', 'TIDEL Park IT SEZ', 'Peelamedu Block']
        }
      },
      {
        id: 'TN-04',
        name: 'Madurai',
        districts: ['Madurai'],
        assemblyConstituencies: ['Melur', 'Madurai East', 'Madurai North', 'Madurai South', 'Madurai Central', 'Madurai West'],
        talukas: ['Madurai North Taluk', 'Madurai South Taluk', 'Melur Taluk', 'Vadipatti Taluk', 'Thiruparankundram Taluk'],
        assemblyMapping: {
          'Madurai Central': ['Madurai South Taluk', 'Meenakshi Temple Heritage Mada Streets', 'Simmakkal Ward'],
          'Madurai North': ['Madurai North Taluk', 'Goripalayam Circle', 'Tallakulam Block'],
          'Madurai West': ['Madurai South Taluk', 'Arapalayam Circle', 'Ellis Nagar Ward']
        }
      }
    ]
  },
  {
    name: 'Telangana',
    code: 'TG',
    type: 'state',
    themeColor: '#d97706', // Amber
    parliamentaryConstituencies: [
      {
        id: 'TG-01',
        name: 'Hyderabad',
        districts: ['Hyderabad'],
        assemblyConstituencies: ['Malakpet', 'Karwan', 'Goshamahal', 'Charminar', 'Chandrayangutta', 'Yakutpura', 'Bahadurpura'],
        talukas: ['Charminar Mandal', 'Bandlaguda Mandal', 'Bahadurpura Mandal', 'Asifnagar Mandal', 'Nampally Mandal', 'Saidabad Mandal'],
        assemblyMapping: {
          'Charminar': ['Charminar Mandal', 'Laad Bazaar Pearl Market', 'Madina Circle', 'Pathergatti Ward'],
          'Goshamahal': ['Nampally Mandal', 'Begum Bazaar Trade Market', 'Feelkhana Circle'],
          'Chandrayangutta': ['Bandlaguda Mandal', 'Barkas Circle', 'Kandikal Gate Ward'],
          'Bahadurpura': ['Bahadurpura Mandal', 'Nehru Zoological Park Block', 'Tadbun Circle'],
          'Malakpet': ['Saidabad Mandal', 'Old Malakpet Ward', 'Chanchalguda Circle'],
          'Karwan': ['Asifnagar Mandal', 'Golconda Fort Heritage Zone', 'Langar Houz Ward']
        }
      },
      {
        id: 'TG-02',
        name: 'Secunderabad',
        districts: ['Hyderabad'],
        assemblyConstituencies: ['Musheerabad', 'Amberpet', 'Khairatabad', 'Jubilee Hills', 'Sanathnagar', 'Nampally', 'Secunderabad'],
        talukas: ['Secunderabad Mandal', 'Khairatabad Mandal', 'Musheerabad Mandal', 'Amberpet Mandal', 'Shaikpet Mandal', 'Ameerpet Mandal'],
        assemblyMapping: {
          'Jubilee Hills': ['Shaikpet Mandal', 'Jubilee Hills Road 36 Hub', 'Film Nagar Block', 'Madhapur Hitec City Edge'],
          'Khairatabad': ['Khairatabad Mandal', 'Somajiguda Ward', 'Banjara Hills Road 1 to 12 Circle'],
          'Secunderabad': ['Secunderabad Mandal', 'Paradise Circle', 'MG Road Ward', 'Clock Tower Circle'],
          'Sanathnagar': ['Ameerpet Mandal', 'Sanathnagar Industrial Estate', 'SR Nagar Ward'],
          'Musheerabad': ['Musheerabad Mandal', 'RTC X Roads Circle', 'Chikkadpally Ward']
        }
      },
      {
        id: 'TG-03',
        name: 'Chevella',
        districts: ['Rangareddy'],
        assemblyConstituencies: ['Maheswaram', 'Rajendranagar', 'Serilingampally', 'Chevella', 'Pargi', 'Vikarabad', 'Tandur'],
        talukas: ['Serilingampally Mandal', 'Rajendranagar Mandal', 'Chevella Mandal', 'Gandipet Mandal', 'Shamshabad Mandal'],
        assemblyMapping: {
          'Serilingampally': ['Serilingampally Mandal', 'HITEC City Financial District', 'Gachibowli Circle', 'Kondapur Block'],
          'Rajendranagar': ['Rajendranagar Mandal', 'Budvel Smart City', 'Attapur Circle'],
          'Maheswaram': ['Shamshabad Mandal', 'RGIA Airport Environs', 'Fab City Industrial Zone']
        }
      },
      {
        id: 'TG-04',
        name: 'Warangal',
        districts: ['Warangal', 'Hanamkonda'],
        assemblyConstituencies: ['Ghanpur Station', 'Palakurthi', 'Parkal', 'Warangal West', 'Warangal East', 'Wardhannapet', 'Bhupalpalle'],
        talukas: ['Warangal Mandal', 'Hanamkonda Mandal', 'Kazipet Mandal', 'Wardhannapet Mandal', 'Parkal Mandal'],
        assemblyMapping: {
          'Warangal West': ['Hanamkonda Mandal', 'Subedari Circle', 'Kakatiya University Block'],
          'Warangal East': ['Warangal Mandal', 'Fort Warangal Ward', 'Under Bridge Circle'],
          'Wardhannapet': ['Wardhannapet Mandal', 'Inavolu Mandal']
        }
      }
    ]
  },
  {
    name: 'Tripura',
    code: 'TR',
    type: 'state',
    themeColor: '#0f766e', // Teal
    parliamentaryConstituencies: [
      {
        id: 'TR-01',
        name: 'Tripura West',
        districts: ['West Tripura', 'Sipahijala', 'Khowai'],
        assemblyConstituencies: ['Simna', 'Mohanpur', 'Bamutia', 'Barjala', 'Khayerpur', 'Agartala', 'Ramnagar', 'Town Bordowali', 'Banamalipur', 'Majlishpur', 'Mandaibazar', 'Takarjala', 'Pratapgarh', 'Badharghat', 'Kamalasagar', 'Bishalgarh', 'Golaghati', 'Suryamaninagar', 'Charilam', 'Boxanagar', 'Nalchar', 'Sonamura', 'Dhanpur', 'Khowai', 'Asharambari', 'Pramodnagar', 'Kalyanpur-Pramodnagar', 'Teliamura'],
        talukas: ['Sadar Sub-Division', 'Dukli R.D. Block', 'Jirania Sub-Division', 'Bishalgarh Sub-Division', 'Sonamura Sub-Division'],
        assemblyMapping: {
          'Agartala': ['Sadar Sub-Division', 'Ujjayanta Palace Circle', 'Chowmohani Ward'],
          'Banamalipur': ['Sadar Sub-Division', 'Banamalipur Ward', 'Dhaleswar Circle'],
          'Town Bordowali': ['Sadar Sub-Division', 'Bordowali Ward', 'Battala Market Circle'],
          'Badharghat': ['Dukli R.D. Block', 'Badharghat Industrial Area']
        }
      },
      {
        id: 'TR-02',
        name: 'Tripura East',
        districts: ['North Tripura', 'Unakoti', 'Dhalai', 'South Tripura', 'Gomati'],
        assemblyConstituencies: ['Ramchandraghat', 'Khowai', 'Surma', 'Ambassa', 'Karmachara', 'Chawamanu', 'Pabiachhara', 'Fatikroy', 'Chandipur', 'Kailashahar', 'Kadamtala-Kurti', 'Bagbassa', 'Dharmanagar', 'Jubarajnagar', 'Panisagar', 'Pencharthal', 'Kanchanpur', 'Ampinagar', 'Amarpur', 'Karbook', 'Matarbari', 'Kakraban-Salgarh', 'Rajnagar', 'Belonia', 'Santirbazar', 'Hrishyamukh', 'Jolaibari', 'Manu', 'Sabroom'],
        talukas: ['Dharmanagar Sub-Division', 'Kailashahar Sub-Division', 'Ambassa Sub-Division', 'Udaipur Sub-Division', 'Belonia Sub-Division'],
        assemblyMapping: {
          'Dharmanagar': ['Dharmanagar Sub-Division', 'Dharmanagar Town Block'],
          'Udaipur': ['Udaipur Sub-Division', 'Tripura Sundari Temple Ward'],
          'Ambassa': ['Ambassa Sub-Division', 'Ganganagar Block']
        }
      }
    ]
  },
  {
    name: 'Uttar Pradesh',
    code: 'UP',
    type: 'state',
    themeColor: '#4338ca', // Indigo
    parliamentaryConstituencies: [
      {
        id: 'UP-01',
        name: 'Lucknow',
        districts: ['Lucknow'],
        assemblyConstituencies: ['Lucknow West', 'Lucknow North', 'Lucknow East', 'Lucknow Central', 'Lucknow Cantt'],
        talukas: ['Lucknow Sadar Tehsil', 'Mohanlalganj Tehsil', 'Bakshi Ka Talab Tehsil', 'Sarojini Nagar Tehsil', 'Malihabad Tehsil'],
        assemblyMapping: {
          'Lucknow Central': ['Lucknow Sadar Tehsil', 'Hazratganj Heritage Hub', 'Aminabad Market Circle', 'Kaiserbagh Ward'],
          'Lucknow East': ['Lucknow Sadar Tehsil', 'Gomti Nagar Commercial Hub', 'Vibhuti Khand IT Park', 'Indira Nagar Block'],
          'Lucknow Cantt': ['Lucknow Sadar Tehsil', 'Cantonment Board Ward', 'Sadar Bazar Circle'],
          'Lucknow North': ['Lucknow Sadar Tehsil', 'Aliganj Circle', 'Jankipuram Block'],
          'Lucknow West': ['Lucknow Sadar Tehsil', 'Chowk Chikan Embroidery Cluster', 'Rajajipuram Ward']
        }
      },
      {
        id: 'UP-02',
        name: 'Varanasi',
        districts: ['Varanasi'],
        assemblyConstituencies: ['Rohaniya', 'Varanasi North', 'Varanasi South', 'Varanasi Cantt', 'Sevapuri'],
        talukas: ['Varanasi Sadar Tehsil', 'Pindra Tehsil', 'Raja Talab Tehsil'],
        assemblyMapping: {
          'Varanasi South': ['Varanasi Sadar Tehsil', 'Kashi Vishwanath Corridor', 'Dashashwamedh Ghat Circle', 'Chowk Ward'],
          'Varanasi North': ['Varanasi Sadar Tehsil', 'Sarnath Buddhist Heritage Circle', 'Bhojubir Ward'],
          'Varanasi Cantt': ['Varanasi Sadar Tehsil', 'Cantt Railway Station Circle', 'Sigra Ward', 'BHU Campus Area'],
          'Rohaniya': ['Raja Talab Tehsil', 'Manduadih Industrial Block']
        }
      },
      {
        id: 'UP-03',
        name: 'Noida (Gautam Buddha Nagar)',
        districts: ['Gautam Buddha Nagar'],
        assemblyConstituencies: ['Noida', 'Dadri', 'Jewar'],
        talukas: ['Noida Tehsil', 'Dadri Tehsil', 'Jewar Tehsil'],
        assemblyMapping: {
          'Noida': ['Noida Tehsil', 'Sector 18 Commercial Hub', 'Sector 62 IT Cluster', 'Sector 150 Sports City'],
          'Dadri': ['Dadri Tehsil', 'Greater Noida Alpha Commercial Belt', 'Ecotech Industrial Area'],
          'Jewar': ['Jewar Tehsil', 'Noida International Airport Environs', 'YEIDA Industrial Sector']
        }
      },
      {
        id: 'UP-04',
        name: 'Agra',
        districts: ['Agra'],
        assemblyConstituencies: ['Etmadpur', 'Agra Cantt', 'Agra South', 'Agra North', 'Jalesar'],
        talukas: ['Agra Sadar Tehsil', 'Etmadpur Tehsil', 'Kirawali Tehsil', 'Fatehabad Tehsil', 'Bah Tehsil'],
        assemblyMapping: {
          'Agra South': ['Agra Sadar Tehsil', 'Taj Ganj Marble Handicrafts Cluster', 'Rakabganj Ward'],
          'Agra North': ['Agra Sadar Tehsil', 'Sanjay Place Commercial Hub', 'Dayalbagh Ward'],
          'Agra Cantt': ['Agra Sadar Tehsil', 'Sadar Bazaar Leather Goods Circle', 'Shahganj Ward']
        }
      }
    ]
  },
  {
    name: 'Uttarakhand',
    code: 'UK',
    type: 'state',
    themeColor: '#0284c7', // Sky Blue
    parliamentaryConstituencies: [
      {
        id: 'UK-01',
        name: 'Tehri Garhwal',
        districts: ['Dehradun', 'Tehri Garhwal', 'Uttarkashi'],
        assemblyConstituencies: ['Purola', 'Yamunotri', 'Gangotri', 'Ghansali', 'Prataptnagar', 'Tehri', 'Dhanaulti', 'Chakrata', 'Vikasnagar', 'Sahaspur', 'Dharampur', 'Dehradun Cantt', 'Rajpur Road', 'Mussoorie'],
        talukas: ['Dehradun Sadar Tehsil', 'Vikasnagar Tehsil', 'Rishikesh Tehsil', 'Mussoorie Sub-Tehsil', 'Tehri Tehsil'],
        assemblyMapping: {
          'Rajpur Road': ['Dehradun Sadar Tehsil', 'Clock Tower Paltan Bazaar Circle', 'Dilaram Chowk Ward'],
          'Dharampur': ['Dehradun Sadar Tehsil', 'Nehru Colony Circle', 'Rispana Bridge Ward'],
          'Dehradun Cantt': ['Dehradun Sadar Tehsil', 'Garhi Cantt Ward', 'Ballupur Chowk Circle'],
          'Mussoorie': ['Mussoorie Sub-Tehsil', 'Mall Road Circle', 'Landour Bazaar Ward'],
          'Sahaspur': ['Dehradun Sadar Tehsil', 'Selaqui Industrial Hub', 'Phool Chatti Circle']
        }
      },
      {
        id: 'UK-02',
        name: 'Haridwar',
        districts: ['Haridwar', 'Dehradun'],
        assemblyConstituencies: ['Dharampur', 'Doiwala', 'Rishikesh', 'Haridwar', 'BHEL Ranipur', 'Jwalapur', 'Bhagwanpur', 'Jhabrera', 'Pirankaliyar', 'Roorkee', 'Khanpur', 'Manglaur', 'Laksar', 'Haridwar Rural'],
        talukas: ['Haridwar Tehsil', 'Roorkee Tehsil', 'Bhagwanpur Tehsil', 'Laksar Tehsil', 'Rishikesh Tehsil'],
        assemblyMapping: {
          'Haridwar': ['Haridwar Tehsil', 'Har Ki Pauri Ghat Circle', 'Upper Road Market Ward'],
          'BHEL Ranipur': ['Haridwar Tehsil', 'BHEL Integrated Industrial Estate', 'Shivalik Nagar Ward'],
          'Roorkee': ['Roorkee Tehsil', 'IIT Roorkee Enclave', 'Civil Lines Ward'],
          'Rishikesh': ['Rishikesh Tehsil', 'Triveni Ghat Circle', 'Muni Ki Reti Ward']
        }
      },
      {
        id: 'UK-03',
        name: 'Nainital-Udhamsingh Nagar',
        districts: ['Nainital', 'Udham Singh Nagar'],
        assemblyConstituencies: ['Lalkuwa', 'Bhimtal', 'Nainital', 'Haldwani', 'Kaladhungi', 'Jaspur', 'Kashipur', 'Bajpur', 'Gadarpur', 'Rudrapur', 'Kichha', 'Sitarganj', 'Nanakmatta', 'Khatima'],
        talukas: ['Haldwani Tehsil', 'Nainital Tehsil', 'Rudrapur Tehsil', 'Kashipur Tehsil', 'Kichha Tehsil'],
        assemblyMapping: {
          'Haldwani': ['Haldwani Tehsil', 'Nainital Road Commercial Belt', 'Tikonia Circle'],
          'Nainital': ['Nainital Tehsil', 'Naini Lake Mall Road Ward', 'Tallital Circle'],
          'Rudrapur': ['Rudrapur Tehsil', 'Pantnagar SIDCUL Industrial Estate']
        }
      }
    ]
  },
  {
    name: 'West Bengal',
    code: 'WB',
    type: 'state',
    themeColor: '#0f766e', // Teal
    parliamentaryConstituencies: [
      {
        id: 'WB-01',
        name: 'Kolkata South',
        districts: ['Kolkata', 'South 24 Parganas'],
        assemblyConstituencies: ['Kasba', 'Behala Purba', 'Behala Paschim', 'Kolkata Port', 'Bhabanipur', 'Rashbehari', 'Ballygunge'],
        talukas: ['Alipore Circle', 'Ballygunge Circle', 'Kasba Circle', 'Behala Circle', 'Garden Reach Circle'],
        assemblyMapping: {
          'Bhabanipur': ['Alipore Circle', 'Ashutosh Mukherjee Road Circle', 'Jadubabu Bazaar Ward'],
          'Ballygunge': ['Ballygunge Circle', 'Gariahat Shopping Market', 'Ballygunge Circular Road'],
          'Kasba': ['Kasba Circle', 'Ruby Hospital Junction', 'Acropolis Mall Sector Ward'],
          'Rashbehari': ['Ballygunge Circle', 'Kalighat Temple Circle', 'Lake Market Ward'],
          'Behala Purba': ['Behala Circle', 'Behala Chowrasta Circle', 'James Long Sarani Block']
        }
      },
      {
        id: 'WB-02',
        name: 'Kolkata North',
        districts: ['Kolkata'],
        assemblyConstituencies: ['Chowrangee', 'Entally', 'Beleghata', 'Jorasanko', 'Shyampukur', 'Maniktala', 'Kashipur-Belgachhia'],
        talukas: ['Sealdah Circle', 'Shyambazar Circle', 'Burrabazar Circle', 'College Street Circle'],
        assemblyMapping: {
          'Chowrangee': ['Sealdah Circle', 'Park Street Commercial Hub', 'New Market Ward'],
          'Jorasanko': ['Burrabazar Circle', 'Burrabazar Wholesale Trading Cluster', 'Posta Ward'],
          'Shyampukur': ['Shyambazar Circle', 'Five-Point Crossing Ward', 'Hatibagan Silk Market']
        }
      },
      {
        id: 'WB-03',
        name: 'Howrah',
        districts: ['Howrah'],
        assemblyConstituencies: ['Bally', 'Howrah Uttar', 'Howrah Madhya', 'Shibpur', 'Howrah Dakshin', 'Sankrail', 'Panchla'],
        talukas: ['Howrah Sadar Sub-Division', 'Bally Sub-Division', 'Sankrail Block'],
        assemblyMapping: {
          'Howrah Madhya': ['Howrah Sadar Sub-Division', 'Howrah Railway Station Circle', 'Kadam Tala Ward'],
          'Shibpur': ['Howrah Sadar Sub-Division', 'Nabanna Secretariat Area', 'Mandirtala Circle'],
          'Bally': ['Bally Sub-Division', 'Belur Math Heritage Circle']
        }
      },
      {
        id: 'WB-04',
        name: 'Darjeeling',
        districts: ['Darjeeling', 'Kalimpong'],
        assemblyConstituencies: ['Kalimpong', 'Darjeeling', 'Kurseong', 'Matigara-Naxalbari', 'Siliguri', 'Phansidewa', 'Chopra'],
        talukas: ['Darjeeling Sadar Sub-Division', 'Kurseong Sub-Division', 'Siliguri Municipal Area', 'Matigara Block'],
        assemblyMapping: {
          'Darjeeling': ['Darjeeling Sadar Sub-Division', 'Chowrasta Mall Road', 'Happy Valley Tea Estate'],
          'Siliguri': ['Siliguri Municipal Area', 'Hill Cart Road Commercial Hub', 'Sevoke Road Circle'],
          'Matigara-Naxalbari': ['Matigara Block', 'City Centre Siliguri Sector']
        }
      }
    ]
  },

  // ==========================================
  // 8 UNION TERRITORIES OF INDIA (Official)
  // ==========================================
  {
    name: 'Andaman and Nicobar Islands',
    code: 'AN',
    type: 'ut',
    themeColor: '#0284c7', // Sky Blue
    parliamentaryConstituencies: [
      {
        id: 'AN-01',
        name: 'Andaman and Nicobar Islands',
        districts: ['South Andaman', 'North and Middle Andaman', 'Nicobar'],
        assemblyConstituencies: ['Port Blair Urban', 'Ferrargunj', 'Prothrapur', 'Rangat', 'Mayabunder', 'Diglipur', 'Car Nicobar', 'Campbell Bay'],
        talukas: ['Port Blair Tehsil', 'Ferrargunj Tehsil', 'Rangat Tehsil', 'Mayabunder Tehsil', 'Diglipur Tehsil', 'Car Nicobar Tehsil', 'Great Nicobar Tehsil'],
        assemblyMapping: {
          'Port Blair Urban': ['Port Blair Tehsil', 'Aberdeen Bazaar Circle', 'Cellular Jail Heritage Ward', 'Haddo Port Area', 'Marina Park Ward'],
          'Prothrapur': ['Port Blair Tehsil', 'Garacharma Market Circle', 'Bhatubasti Ward'],
          'Ferrargunj': ['Ferrargunj Tehsil', 'Wimberlygunj Block', 'Bamboo Flat Circle'],
          'Rangat': ['Rangat Tehsil', 'Betapur Block', 'Baratang Circle'],
          'Mayabunder': ['Mayabunder Tehsil', 'Karmatang Block'],
          'Diglipur': ['Diglipur Tehsil', 'Aerial Bay Circle', 'Kalipur Block'],
          'Car Nicobar': ['Car Nicobar Tehsil', 'Malacca Village Block'],
          'Campbell Bay': ['Great Nicobar Tehsil', 'Campbell Bay Port Area', 'Indira Point Circle']
        }
      }
    ]
  },
  {
    name: 'Chandigarh',
    code: 'CH',
    type: 'ut',
    themeColor: '#ea580c', // Orange
    parliamentaryConstituencies: [
      {
        id: 'CH-01',
        name: 'Chandigarh',
        districts: ['Chandigarh'],
        assemblyConstituencies: ['North Chandigarh (Sectors 1-12)', 'Central Chandigarh (Sectors 14-25)', 'South Chandigarh (Sectors 31-47)', 'East Chandigarh (Manimajra & Industrial Area)'],
        talukas: ['Chandigarh Sadar Sub-Division', 'Chandigarh South Sub-Division', 'Chandigarh East Sub-Division', 'Manimajra Sub-Tehsil'],
        assemblyMapping: {
          'North Chandigarh (Sectors 1-12)': ['Chandigarh Sadar Sub-Division', 'Capitol Complex Heritage Zone', 'Sector 9 Secretariat Circle', 'PGI Medical Campus Block'],
          'Central Chandigarh (Sectors 14-25)': ['Chandigarh Sadar Sub-Division', 'Sector 17 City Plaza Commercial Hub', 'Panjab University Campus', 'Sector 22 Market Ward'],
          'South Chandigarh (Sectors 31-47)': ['Chandigarh South Sub-Division', 'Sector 34 Commercial Sector', 'Sector 35 Hotel Corridor', 'Sector 43 ISBT Block'],
          'East Chandigarh (Manimajra & Industrial Area)': ['Chandigarh East Sub-Division', 'Industrial Area Phase 1 & 2', 'Elante Mall IT Park Zone', 'Manimajra Old Town Block']
        }
      }
    ]
  },
  {
    name: 'Dadra and Nagar Haveli and Daman and Diu',
    code: 'DN',
    type: 'ut',
    themeColor: '#0891b2', // Cyan
    parliamentaryConstituencies: [
      {
        id: 'DN-01',
        name: 'Dadra and Nagar Haveli',
        districts: ['Dadra and Nagar Haveli'],
        assemblyConstituencies: ['Silvassa Urban', 'Dadra Industrial Hub', 'Khanvel Tourism Zone', 'Rakholi Block'],
        talukas: ['Silvassa Taluka', 'Khanvel Taluka'],
        assemblyMapping: {
          'Silvassa Urban': ['Silvassa Taluka', 'Kilvani Naka Circle', 'Tokarkhada Ward', 'Sayli Road Circle'],
          'Dadra Industrial Hub': ['Silvassa Taluka', 'Dadra GIDC Industrial Belt', 'Demni Block'],
          'Khanvel Tourism Zone': ['Khanvel Taluka', 'Dudhani Lake Environs', 'Bindrabin Circle'],
          'Rakholi Block': ['Silvassa Taluka', 'Rakholi Industrial Cluster', 'Khadoli Block']
        }
      },
      {
        id: 'DN-02',
        name: 'Daman and Diu',
        districts: ['Daman', 'Diu'],
        assemblyConstituencies: ['Daman Nani', 'Daman Moti', 'Diu Town', 'Ghoghla Coastal Area'],
        talukas: ['Daman Taluka', 'Diu Taluka'],
        assemblyMapping: {
          'Daman Nani': ['Daman Taluka', 'Nani Daman Fort Ward', 'Devka Beach Road Circle', 'Kathiria Ward'],
          'Daman Moti': ['Daman Taluka', 'Moti Daman Secretariat Zone', 'Jampore Beach Circle'],
          'Diu Town': ['Diu Taluka', 'Diu Fort Portuguese Quarter', 'Bunder Chowk Ward'],
          'Ghoghla Coastal Area': ['Diu Taluka', 'Ghoghla Golden Sand Beach Sector']
        }
      }
    ]
  },
  {
    name: 'Delhi (NCT)',
    code: 'DL',
    type: 'ut',
    themeColor: '#be123c', // Rose
    parliamentaryConstituencies: [
      {
        id: 'DL-01',
        name: 'New Delhi',
        districts: ['New Delhi', 'Central Delhi'],
        assemblyConstituencies: ['Karol Bagh', 'Patel Nagar', 'Moti Nagar', 'Delhi Cantt', 'Rajinder Nagar', 'New Delhi', 'Kasturba Nagar', 'Malviya Nagar', 'R K Puram', 'Greater Kailash'],
        talukas: ['Chanakyapuri Tehsil', 'Connaught Place Tehsil', 'Vasant Vihar Tehsil', 'Karol Bagh Tehsil'],
        assemblyMapping: {
          'New Delhi': ['Connaught Place Tehsil', 'Connaught Place Inner/Outer Circle', 'Barakhamba Road Ward', 'Khan Market High Street'],
          'Greater Kailash': ['Vasant Vihar Tehsil', 'GK-1 M-Block Market Hub', 'GK-2 Savitri Cinema Block', 'Nehru Place IT Market'],
          'Malviya Nagar': ['Vasant Vihar Tehsil', 'Saket District Centre', 'Select Citywalk Hub', 'Sarvodaya Enclave'],
          'Karol Bagh': ['Karol Bagh Tehsil', 'Ajmal Khan Road Jewelry Market', 'Bank Street Gold Market', 'Ghaffar Market Circle'],
          'Delhi Cantt': ['Chanakyapuri Tehsil', 'Dhaula Kuan Enclave', 'Subroto Park Ward'],
          'R K Puram': ['Vasant Vihar Tehsil', 'Bhikaji Cama Place', 'Sector 1 to 12 RKP Wards']
        }
      },
      {
        id: 'DL-02',
        name: 'South Delhi',
        districts: ['South Delhi', 'South East Delhi'],
        assemblyConstituencies: ['Bijwasan', 'Palam', 'Mehrauli', 'Chhatarpur', 'Deoli', 'Ambedkar Nagar', 'Sangam Vihar', 'Kalkaji', 'Tughlakabad', 'Badarpur'],
        talukas: ['Saket Tehsil', 'Hauz Khas Tehsil', 'Mehrauli Tehsil', 'Kalkaji Tehsil'],
        assemblyMapping: {
          'Kalkaji': ['Kalkaji Tehsil', 'Kalkaji Temple Circle', 'CR Park Market Block', 'Okhla Industrial Area Phase 1-3'],
          'Chhatarpur': ['Mehrauli Tehsil', 'Chhatarpur Temple Complex Ward', 'Gadaipur Block', 'Sultanpur Metro Zone'],
          'Mehrauli': ['Mehrauli Tehsil', 'Qutub Minar Heritage Zone', 'Lado Sarai Design District'],
          'Tughlakabad': ['Kalkaji Tehsil', 'Tughlakabad Fort Environs', 'Maa Anandmayee Marg'],
          'Badarpur': ['Kalkaji Tehsil', 'Badarpur Border Terminal', 'Mathura Road Industrial Hub']
        }
      },
      {
        id: 'DL-03',
        name: 'Chandni Chowk',
        districts: ['North Delhi', 'Central Delhi'],
        assemblyConstituencies: ['Adarsh Nagar', 'Shakur Basti', 'Tri Nagar', 'Wazirpur', 'Model Town', 'Sadar Bazar', 'Chandni Chowk', 'Matia Mahal', 'Ballimaran'],
        talukas: ['Kotwali Tehsil', 'Civil Lines Tehsil', 'Sadar Bazar Tehsil', 'Model Town Tehsil'],
        assemblyMapping: {
          'Chandni Chowk': ['Kotwali Tehsil', 'Dariba Kalan Jewelry Market', 'Kinari Bazaar', 'Khari Baoli Spice Hub', 'Town Hall Ward'],
          'Sadar Bazar': ['Sadar Bazar Tehsil', 'Asia Largest Wholesale Bazaar Ward', 'Qutab Road Circle'],
          'Matia Mahal': ['Kotwali Tehsil', 'Jama Masjid Heritage Ward', 'Chitli Qabar Circle'],
          'Model Town': ['Model Town Tehsil', 'Gujranwala Town Block', 'Derawal Nagar Ward']
        }
      },
      {
        id: 'DL-04',
        name: 'East Delhi',
        districts: ['East Delhi', 'Shahdara'],
        assemblyConstituencies: ['Jangpura', 'Okhla', 'Trilokpuri', 'Kondli', 'Patparganj', 'Laxmi Nagar', 'Vishwas Nagar', 'Krishna Nagar', 'Gandhi Nagar', 'Shahdara'],
        talukas: ['Preet Vihar Tehsil', 'Mayur Vihar Tehsil', 'Gandhi Nagar Tehsil', 'Shahdara Tehsil'],
        assemblyMapping: {
          'Laxmi Nagar': ['Preet Vihar Tehsil', 'Vikas Marg CA Hub', 'Shakarpur Commercial Market'],
          'Gandhi Nagar': ['Gandhi Nagar Tehsil', 'Asia Largest Ready-Made Garments Market', 'Seelampur Link'],
          'Patparganj': ['Mayur Vihar Tehsil', 'Patparganj Industrial Area', 'IP Extension Societies Block'],
          'Krishna Nagar': ['Shahdara Tehsil', 'Lal Quarter Market Circle']
        }
      }
    ]
  },
  {
    name: 'Jammu and Kashmir',
    code: 'JK',
    type: 'ut',
    themeColor: '#0284c7', // Sky Blue
    parliamentaryConstituencies: [
      {
        id: 'JK-01',
        name: 'Srinagar',
        districts: ['Srinagar', 'Budgam', 'Ganderbal', 'Pulwama'],
        assemblyConstituencies: ['Kangan', 'Ganderbal', 'Hazratbal', 'Zadibal', 'Eidgah', 'Khanyar', 'Habba Kadal', 'Lal Chowk', 'Channapora', 'Zadibal', 'Budgam', 'Beerwah', 'Khansahib', 'Chadoora', 'Charar-i-Sharief', 'Pampore'],
        talukas: ['Srinagar Central Tehsil', 'Srinagar South Tehsil', 'Eidgah Tehsil', 'Khanyar Tehsil', 'Ganderbal Tehsil', 'Budgam Tehsil'],
        assemblyMapping: {
          'Lal Chowk': ['Srinagar Central Tehsil', 'Clock Tower Historic Hub', 'Residency Road Commercial Line', 'Polo View Market'],
          'Hazratbal': ['Srinagar Central Tehsil', 'Dal Lake Boulevard Corridor', 'Kashmir University Campus Block'],
          'Khanyar': ['Khanyar Tehsil', 'Nowhatta Downtown Market', 'Dastgeer Sahib Shrine Ward'],
          'Pampore': ['Pulwama Tehsil', 'Kashmir Saffron Heritage Plateaus', 'National Highway Spice Corridor']
        }
      },
      {
        id: 'JK-02',
        name: 'Jammu',
        districts: ['Jammu', 'Samba', 'Reasi'],
        assemblyConstituencies: ['Bishnah', 'Suchetgarh', 'R. S. Pura', 'Jammu South', 'Bahu', 'Jammu East', 'Nagrota', 'Jammu West', 'Marh', 'Akhnoor', 'Chhamb', 'Ramgarh', 'Samba', 'Vijaypur', 'Gulabgarh', 'Reasi', 'Shri Mata Vaishno Devi'],
        talukas: ['Jammu Urban Tehsil', 'Bahu Tehsil', 'Jammu South Tehsil', 'R.S. Pura Tehsil', 'Akhnoor Tehsil', 'Katra Tehsil'],
        assemblyMapping: {
          'Jammu East': ['Jammu Urban Tehsil', 'Raghunath Bazaar Temple Market', 'City Chowk Ward', 'Purani Mandi Circle'],
          'Bahu': ['Bahu Tehsil', 'Gandhi Nagar Posh Colony', 'Bahu Fort Heritage Park', 'Trikuta Nagar Business Hub'],
          'Jammu West': ['Jammu Urban Tehsil', 'Janipur Court Complex', 'Bakshi Nagar Ward'],
          'Shri Mata Vaishno Devi': ['Katra Tehsil', 'Katra Base Camp Commercial Area', 'Bhavan Holy Track Sector']
        }
      },
      {
        id: 'JK-03',
        name: 'Baramulla',
        districts: ['Baramulla', 'Kupwara', 'Bandipora'],
        assemblyConstituencies: ['Karnah', 'Trehgam', 'Kupwara', 'Lolab', 'Handwara', 'Langate', 'Sopore', 'Rafiabad', 'Uri', 'Baramulla', 'Gulmarg', 'Wagoora-Kreeri', 'Pattan', 'Sonawari', 'Bandipora', 'Gurez'],
        talukas: ['Baramulla Tehsil', 'Sopore Tehsil', 'Tangmarg Tehsil', 'Kupwara Tehsil', 'Handwara Tehsil'],
        assemblyMapping: {
          'Baramulla': ['Baramulla Tehsil', 'Khanpora Market Circle', 'Old Town Jhelum Banks'],
          'Sopore': ['Sopore Tehsil', 'Apple Town Asia Largest Fruit Mandi', 'Main Chowk Ward'],
          'Gulmarg': ['Tangmarg Tehsil', 'Gulmarg Ski Resort Environs', 'Tangmarg Market Block']
        }
      }
    ]
  },
  {
    name: 'Ladakh',
    code: 'LA',
    type: 'ut',
    themeColor: '#b45309', // Terracotta
    parliamentaryConstituencies: [
      {
        id: 'LA-01',
        name: 'Ladakh',
        districts: ['Leh', 'Kargil'],
        assemblyConstituencies: ['Leh Urban', 'Nubra Valley', 'Changthang', 'Khaltsi', 'Kargil Town', 'Zanskar Valley', 'Drass Sub-Division', 'Sankoo Block'],
        talukas: ['Leh Tehsil', 'Diskit Nubra Tehsil', 'Nyoma Tehsil', 'Kargil Tehsil', 'Zanskar Padum Tehsil', 'Drass Tehsil'],
        assemblyMapping: {
          'Leh Urban': ['Leh Tehsil', 'Main Bazaar Heritage Market', 'Leh Palace Fort Ward', 'Choglamsar Tibetan Colony', 'Skara Ward'],
          'Nubra Valley': ['Diskit Nubra Tehsil', 'Hunder White Sand Dunes Sector', 'Turtuk Border Village Block'],
          'Changthang': ['Nyoma Tehsil', 'Pangong Tso Lake Environs', 'Hanle Dark Sky Sanctuary Block'],
          'Kargil Town': ['Kargil Tehsil', 'Suru River Embankment Market', 'Baroo Ward', 'Biamathang Ward'],
          'Zanskar Valley': ['Zanskar Padum Tehsil', 'Padum Valley Center', 'Karsha Monastery Block'],
          'Drass Sub-Division': ['Drass Tehsil', 'Tololing Kargil War Memorial Sector', 'Bhimbet Market Circle']
        }
      }
    ]
  },
  {
    name: 'Lakshadweep',
    code: 'LD',
    type: 'ut',
    themeColor: '#0284c7', // Coral Blue
    parliamentaryConstituencies: [
      {
        id: 'LD-01',
        name: 'Lakshadweep',
        districts: ['Lakshadweep'],
        assemblyConstituencies: ['Kavaratti Island (Capital HQ)', 'Agatti Island (Airport Hub)', 'Amini Island', 'Androth Island', 'Minicoy Island (Southern Atoll)', 'Kadmat Island', 'Kiltan Island', 'Chetlat Island', 'Kalpeni Island'],
        talukas: ['Kavaratti Sub-Division', 'Agatti Sub-Division', 'Amini Sub-Division', 'Androth Sub-Division', 'Minicoy Sub-Division'],
        assemblyMapping: {
          'Kavaratti Island (Capital HQ)': ['Kavaratti Sub-Division', 'Secretariat Jetty Ward', 'Ujra Mosque Environs', 'Marine Aquarium Block'],
          'Agatti Island (Airport Hub)': ['Agatti Sub-Division', 'Airport Terminal Road', 'Eastern Lagoon Eco Tourism Ward'],
          'Minicoy Island (Southern Atoll)': ['Minicoy Sub-Division', 'Historic Lighthouse Ward', 'Bada Village Traditional Village'],
          'Androth Island': ['Androth Sub-Division', 'Saint Ubaidullah Shrine Sector', 'Coir Production Hub'],
          'Kadmat Island': ['Amini Sub-Division', 'Water Sports Diving Centre Sector', 'Lagoon Beach Strip'],
          'Kalpeni Island': ['Kavaratti Sub-Division', 'Tip Beach Island Cluster', 'Pitti Bird Sanctuary Sector']
        }
      }
    ]
  },
  {
    name: 'Puducherry',
    code: 'PY',
    type: 'ut',
    themeColor: '#059669', // Emerald
    parliamentaryConstituencies: [
      {
        id: 'PY-01',
        name: 'Puducherry',
        districts: ['Puducherry', 'Karaikal', 'Mahe', 'Yanam'],
        assemblyConstituencies: ['Mannadipet', 'Thirubuvanai', 'Ossudu', 'Mangalam', 'Villianur', 'Ozhukarai', 'Kadirgamam', 'Indira Nagar', 'Thattanchavady', 'Kamaraj Nagar', 'Lawspet', 'Kalapet', 'Muthialpet', 'Raj Bhavan (French Quarter)', 'Oupalam', 'Orleampeth', 'Nellithope', 'Mudaliarpet', 'Ariankuppam', 'Manavely', 'Embalam', 'Nettapakkam', 'Bahour', 'Nedungadu', 'Thirunallar', 'Karaikal North', 'Karaikal South', 'Neravy T R Pattinam', 'Mahe', 'Yanam'],
        talukas: ['Puducherry Taluk', 'Oulgaret Taluk', 'Villianur Taluk', 'Bahour Taluk', 'Karaikal Taluk', 'Mahe Sub-Taluk', 'Yanam Sub-Taluk'],
        assemblyMapping: {
          'Raj Bhavan (French Quarter)': ['Puducherry Taluk', 'White Town Heritage French Quarter', 'Goubert Avenue Promenade Beach', 'Aurobindo Ashram Ward'],
          'Lawspet': ['Oulgaret Taluk', 'Airport Road Commercial Area', 'Navalar Nagar Ward'],
          'Kalapet': ['Oulgaret Taluk', 'Pondicherry University Campus', 'Auroville Southern Environs', 'ECR Coast'],
          'Karaikal North': ['Karaikal Taluk', 'Karaikal Port Logistic Sector', 'Ambagarathur Circle'],
          'Thirunallar': ['Karaikal Taluk', 'Lord Saneeswara Temple Heritage Block'],
          'Mahe': ['Mahe Sub-Taluk', 'Mayyazhi Riverbank Promenade', 'Govt House Road Ward'],
          'Yanam': ['Yanam Sub-Taluk', 'Godavari Riverbank Pier', 'GMC Balayogi Nagar Ward']
        }
      }
    ]
  }
];

export const INDIAN_STATES_DATA = INDIAN_STATES;

export const TOTAL_INDIAN_STATES = 28;
export const TOTAL_INDIAN_UTS = 8;
export const TOTAL_INDIAN_ENTITIES = 36;

/**
 * Returns all 28 States and 8 UTs categorized
 */
export function getAllStatesAndUTs() {
  return INDIAN_STATES;
}

export function getAllStateNames(): string[] {
  return INDIAN_STATES.map((s) => s.name);
}

export function getStateByName(name: string): IndianStateData | undefined {
  return INDIAN_STATES.find(
    (s) => s.name.toLowerCase() === name.trim().toLowerCase() || s.code.toLowerCase() === name.trim().toLowerCase()
  );
}

export function getParliamentaryConstituencies(stateName: string) {
  const st = getStateByName(stateName);
  return st ? st.parliamentaryConstituencies : [];
}

export function getAssemblyConstituencies(stateName: string, pcName: string): string[] {
  const st = getStateByName(stateName);
  if (!st) return [];
  const pc = st.parliamentaryConstituencies.find(
    (p) => p.name.toLowerCase() === pcName.trim().toLowerCase() || p.id.toLowerCase() === pcName.trim().toLowerCase()
  );
  return pc ? pc.assemblyConstituencies : [];
}

export function getTalukasForAssembly(stateName: string, pcName: string, acName: string): string[] {
  const st = getStateByName(stateName);
  if (!st) return [];
  const pc = st.parliamentaryConstituencies.find(
    (p) => p.name.toLowerCase() === pcName.trim().toLowerCase() || p.id.toLowerCase() === pcName.trim().toLowerCase()
  );
  if (!pc) return [];

  // 1. Try explicit AC-to-Taluka mapping
  if (pc.assemblyMapping && pc.assemblyMapping[acName]) {
    return pc.assemblyMapping[acName];
  }

  // 2. Try case-insensitive matching in assemblyMapping
  if (pc.assemblyMapping) {
    const matchedKey = Object.keys(pc.assemblyMapping).find(
      (k) => k.toLowerCase() === acName.trim().toLowerCase()
    );
    if (matchedKey && pc.assemblyMapping[matchedKey]) {
      return pc.assemblyMapping[matchedKey];
    }
  }

  // 3. Fallback to PC talukas if available
  if (pc.talukas && pc.talukas.length > 0) {
    return pc.talukas;
  }

  // 4. Default synthetic taluka/mandal based on AC name
  return [`${acName} Mandal`, `${acName} Rural Block`, `${acName} Urban Circle`];
}
