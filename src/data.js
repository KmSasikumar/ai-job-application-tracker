/* =====================================================================
   YOUR DATA. Replace the samples below with your own applications.
   Dates are YYYY-MM-DD. Status is Saved, Applied, Screening, Interview,
   Offer or Rejected. Use "" for anything you have not set.
   SAMPLES_WRITTEN_ON keeps sample dates close to today. Set it to ""
   when you paste in real applications, so your dates stay exact.
   Changes made on the page are saved in the browser and take priority:
   press "Clear samples", then "Restore samples" to load an edited list.
   All companies and listings here are fictional.
   ===================================================================== */
export const SAMPLES_WRITTEN_ON = "2026-12-24";
export const MY_SKILLS = ["HTML","CSS","JavaScript","TypeScript","React","Node.js","Express","MongoDB","SQL","Git","REST APIs","Figma","Jest"];
export const SAMPLE_APPLICATIONS = [
  {company:"Kitewing Labs",role:"Frontend Developer Intern",location:"Bengaluru",applied:"2026-12-21",status:"Applied",match:84,due:"2026-12-29",action:"Check in with the recruiter by email"},
  {company:"Cobalt Row",role:"Junior Full-Stack Developer",location:"Mumbai",applied:"2026-12-18",status:"Applied",match:79,due:"2026-12-31",action:"Ask about the hiring timeline"},
  {company:"Farrowtech",role:"Web Developer Trainee",location:"Kochi",applied:"2026-12-17",status:"Applied",match:77,due:"",action:""},
  {company:"Marrowfield",role:"Junior React Developer",location:"Pune",applied:"2026-12-14",status:"Applied",match:88,due:"2026-12-22",action:"Email the recruiter for an update"},
  {company:"Brightloom",role:"MERN Stack Developer",location:"Gurugram",applied:"2026-12-11",status:"Screening",match:83,due:"2026-12-23",action:"Return the take-home coding task"},
  {company:"Tidal Ledger",role:"Full-Stack Developer Trainee",location:"Hyderabad",applied:"2026-12-09",status:"Screening",match:81,due:"2026-12-28",action:"Prepare for the screening call"},
  {company:"Oakpath Health",role:"Graduate Frontend Engineer",location:"Remote",applied:"2026-12-04",status:"Interview",match:91,due:"2026-12-24",action:"Confirm the technical interview slot"},
  {company:"Pixelmoor",role:"UI Developer",location:"Chennai",applied:"2026-11-30",status:"Interview",match:86,due:"2026-12-21",action:"Send a thank-you note for round one"},
  {company:"Quillstack",role:"Node.js Developer, Fresher",location:"Noida",applied:"2026-11-24",status:"Rejected",match:62,due:"",action:""},
  {company:"Lanternbay",role:"Associate Software Engineer",location:"Bengaluru",applied:"2026-11-18",status:"Offer",match:89,due:"2026-12-30",action:"Reply to the offer letter"},
  {company:"Sunfold Studio",role:"Frontend Developer, Fresher",location:"Remote",applied:"",status:"Saved",match:90,due:"2026-12-29",action:"Finish the cover letter and apply"},
  {company:"Nodeharbour",role:"Graduate Software Engineer",location:"Hyderabad",applied:"",status:"Saved",match:74,due:"",action:""}
];
/* Match % is worked out from MY_SKILLS, so only list what each role asks for. */
export const QUALITY_PICKS = [
  {id:"fernlight",company:"Fernlight",role:"Junior Frontend Engineer",location:"Bengaluru",skills:["React","TypeScript","JavaScript","HTML","CSS","Figma","Jest","Git","REST APIs","SQL","Storybook"],why:"Close to your daily toolkit. Designs arrive in Figma and every component ships with tests."},
  {id:"harbourgrid",company:"Harbourgrid",role:"Full-Stack Developer, Fresher",location:"Pune",skills:["React","Node.js","Express","MongoDB","JavaScript","REST APIs","Git","Docker"],why:"A true MERN role that is open to freshers, so you would work on both sides of the app."},
  {id:"plainfare",company:"Plainfare",role:"Associate Web Developer",location:"Hyderabad",skills:["JavaScript","HTML","CSS","Node.js","SQL","Git","AWS"],why:"A steady mix of web pages and small services, with SQL as a core part of the work."},
  {id:"mosswood",company:"Mosswood Digital",role:"React Developer Trainee",location:"Remote",skills:["React","JavaScript","HTML","CSS","Git","Next.js"],why:"Trainee level and remote, with interface work from the start. Next.js builds on React."},
  {id:"arcwell",company:"Arcwell",role:"Graduate Product Engineer",location:"Chennai",skills:["TypeScript","React","Node.js","SQL","GraphQL"],why:"TypeScript runs from screen to server here, which makes it a good place to grow full-stack."}
];
