// Single source of business facts and the links built from them.
export const business = {
  name: 'Dhruv Fine Trip',
  phones: ['7310224488', '9621110066'],
  whatsapp: '917310224488',
  facebook: 'https://www.facebook.com/share/18bo2AcbGZ/',
  instagram: 'https://www.instagram.com/dhruv_fine_trip',
  address: '65 Phase 1, Ravindra Enclave, Baltana, Zirakpur, Dist. SAS Nagar (Mohali), Punjab',
};

export const telLink = (phone = business.phones[0]) => `tel:+91${phone}`;

export const formatPhone = (phone) => `+91 ${phone.slice(0, 5)} ${phone.slice(5)}`;

// To the owner, or to a customer's number from the admin.
export const whatsappLink = (text, to = business.whatsapp) => `https://wa.me/${to}?text=${encodeURIComponent(text)}`;

// A short message in the visitor's own words, for example "please share the fare to Manali."
export const askLink = (text) => whatsappLink(`Hi ${business.name}, ${text}`);

const place = encodeURIComponent(business.address);

export const mapLink = `https://www.google.com/maps/search/?api=1&query=${place}`;

export const mapEmbed = `https://www.google.com/maps?q=${place}&output=embed`;
