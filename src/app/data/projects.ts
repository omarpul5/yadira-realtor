
export type PropertyProject = {
  name: string;
  location: string;
  address?: string;
  href: string;
  propertyTypes: string[];
  price?: number;
};

export const projects: PropertyProject[] = [
  {
    name: "72 Park",
    location: "North Beach, Miami Beach",
    address: "580 72nd Street, Miami Beach, FL 33141",
    href: "/proyectos/72-park",
    propertyTypes: ["Apartamento"],
  },
  {
    name: "Aria Reserve",
    location: "Edgewater, Miami",
    address: "725 NE 24th Street, Miami, FL 33137",
    href: "/proyectos/aria-reserve",
    propertyTypes: ["Apartamento"],
  },
  {
    name: "Edge House Miami",
    location: "Edgewater, Miami",
    address: "1837 NE 4th Avenue, Miami, FL 33132",
    href: "/proyectos/edge-house-miami",
    propertyTypes: ["Estudio", "Apartamento"],
  },

  {
    name: "Delano Residences & Hotel Miami",
    location: "Downtown Miami",
    address: "400 Biscayne Boulevard, Miami, FL 33132",
    href: "/proyectos/delano-residences-miami",
    propertyTypes: ["Estudio", "Apartamento"],
  },

  {
    name: "Frida Kahlo Wynwood Residences",
    location: "Wynwood, Miami",
    address: "119 NW 29th Street, Miami, FL 33127",
    href: "/proyectos/frida-kahlo",
    propertyTypes: ["Estudio", "Apartamento"],
  },
  {
    name: "Natiivo Fort Lauderdale",
    location: "Downtown Fort Lauderdale",
    address: "200 West Broward Boulevard, Fort Lauderdale, FL 33311",
    href: "/proyectos/natiivo-fort-lauderdale",
    propertyTypes: ["Estudio", "Apartamento"],
  },
  {
    name: "NEXO Residences",
    location: "North Miami Beach",
    address: "13899 Biscayne Boulevard, North Miami Beach, FL 33181",
    href: "/proyectos/nexo-residences",
    propertyTypes: ["Estudio", "Apartamento"],
  },
  {
    name: "Okan Tower",
    location: "Downtown Miami",
    address: "555 N Miami Avenue, Miami, FL 33132",
    href: "/proyectos/okan-tower",
    propertyTypes: ["Estudio", "Apartamento"],
  },
  {
    name: "TwentySixth & 2nd Wynwood Residences",
    location: "Wynwood, Miami",
    href: "/proyectos/twentysixth-2nd",
    propertyTypes: ["Estudio", "Apartamento"],
  },
];
