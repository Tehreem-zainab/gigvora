export type Profile = {
  name: string;
  skills: string;
  hourlyRate: string;
  bio: string;
  portfolioLinks: string;
};

export type Job = {
  id: string;
  dateFound: string;
  platform: string;
  title: string;
  description: string;
  budget: string;
  clientCountry: string;
  jobLink: string;
  nicheTag: string;
};

export const emptyProfile: Profile = {
  name: "",
  skills: "",
  hourlyRate: "",
  bio: "",
  portfolioLinks: "",
};

export function isProfileComplete(profile: Profile): boolean {
  return profile.name.trim().length > 0 && profile.skills.trim().length > 0;
}
