
import React, { useEffect, useState } from 'react';
import { supabase } from './supabase';

const ADMIN_ID = 'd2fbddf5-f882-46ce-af52-5246bf08bf07';

export default function App() {
  const [projects, setProjects] = useState([]);
  const [achievements, setAchievements] = useState([]);
const [achievementTitle, setAchievementTitle] = useState('');
const [achievementDescription, setAchievementDescription] = useState('');
const [achievementImage, setAchievementImage] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Graphic Design');
  const [videoUrl, setVideoUrl] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [galleryFiles, setGalleryFiles] = useState([]);
  const [editGalleryFiles, setEditGalleryFiles] = useState([]);
  const [editing, setEditing] = useState(null);
  const [language, setLanguage] = useState('en');
  const [message, setMessage] = useState('');
  const [visitorId, setVisitorId] = useState('');
  const [activeProjectCategory, setActiveProjectCategory] = useState('All');
  const [projectLikes, setProjectLikes] = useState({});
  const [likedProjects, setLikedProjects] = useState({});
  const [likeLoading, setLikeLoading] = useState({});
const [isFollowing, setIsFollowing] = useState(false);
const [siteStats, setSiteStats] = useState({
  followers: 0,
  total_visits: 0,
  today_visits: 0,
});
const [followLoading, setFollowLoading] = useState(false);
// WEBSITE SETTINGS

const defaultSettings = {
  id: 1,
  site_name: 'SASA DESIGN',
  logo_url: '',
  hero_title: 'DESIGN YOUR VISION.',
  hero_description: 'Welcome to SASA DESIGN. Creative graphic design and video editing crafted to make your vision stand out.',
  about_text: 'SASA DESIGN focuses on graphic design, video editing and visual storytelling.',
  about_name: '',
about_role: '',
about_bio: '',
about_image_url: '',
about_gallery: [],
  phone: '',
  whatsapp: '',
  instagram_url: '',
  facebook_url: '',
  youtube_url: '',
community_stats_public: true,
  project_likes_public: true,
primary_color: '#C6FF42',
  background_color: '#090B09',
  text_color: '#F1F2EC',
};


const [settings, setSettings] = useState(defaultSettings);
const [aboutModalOpen, setAboutModalOpen] = useState(false);
const [selectedProject, setSelectedProject] = useState(null);
const [selectedProjectImageIndex, setSelectedProjectImageIndex] = useState(0);
const [followCelebration, setFollowCelebration] = useState(false);
useEffect(() => {
  if (!selectedProject) return;

  const projectImages = [
    selectedProject.image_url,
    ...(Array.isArray(selectedProject.gallery_urls)
      ? selectedProject.gallery_urls
      : [])
  ].filter(Boolean);

  const handleGalleryKeys = (event) => {
    if (event.key === 'Escape') {
      setSelectedProject(null);
      return;
    }

    if (projectImages.length <= 1) return;

    if (event.key === 'ArrowRight') {
      setSelectedProjectImageIndex(current =>
        (current + 1) % projectImages.length
      );
    }

    if (event.key === 'ArrowLeft') {
      setSelectedProjectImageIndex(current =>
        (current - 1 + projectImages.length) % projectImages.length
      );
    }
  };

  window.addEventListener('keydown', handleGalleryKeys);

  return () => {
    window.removeEventListener('keydown', handleGalleryKeys);
  };
}, [selectedProject]);
useEffect(() => {
  document.documentElement.style.setProperty('--primary-color', settings.primary_color);
  document.documentElement.style.setProperty('--background-color', settings.background_color);
  document.documentElement.style.setProperty('--text-color', settings.text_color);
}, [settings.primary_color, settings.background_color, settings.text_color]);
const [settingsLoading, setSettingsLoading] = useState(false);
const [settingsSaving, setSettingsSaving] = useState(false);
const [logoFile, setLogoFile] = useState(null);
const [aboutImageFile, setAboutImageFile] = useState(null);
const [aboutGalleryFiles, setAboutGalleryFiles] = useState([]);
  const isAdmin = session?.user?.id === ADMIN_ID;
  useEffect(() => {
  let id = localStorage.getItem('sasa_visitor_id');

  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem('sasa_visitor_id', id);
  }

  setVisitorId(id);
}, []);

useEffect(() => {
  if (!visitorId) return;

  async function loadVisitorData() {
    const { error: visitError } = await supabase.rpc(
      'track_site_visit',
      { p_visitor_id: visitorId }
    );

    const { data: stats, error: statsError } = await supabase.rpc(
      'get_site_stats'
    );

    if (!visitError && !statsError && stats) {
      setSiteStats(stats);
    }

    const { data: followData, error: followError } = await supabase
      .rpc('get_follow_status', { p_visitor_id: visitorId });

    if (!followError) {
      setIsFollowing(Boolean(followData));
    }

    const { data: likesData, error: likesError } = await supabase.rpc(
      'get_project_likes',
      { p_visitor_id: visitorId }
    );

    if (!likesError && likesData) {
      const counts = {};
      const liked = {};

      likesData.forEach((item) => {
        counts[item.project_id] = item.likes_count;
        liked[item.project_id] = item.liked_by_visitor;
      });

            setProjectLikes(counts);
      setLikedProjects(liked);
    }
  }

  loadVisitorData();
}, [visitorId]);

async function toggleFollow() {
  if (!visitorId || followLoading) return;

  setFollowLoading(true);

  const functionName = isFollowing ? 'unfollow_site' : 'follow_site';

  const { error } = await supabase.rpc(functionName, {
    p_visitor_id: visitorId,
  });

  if (error) {
    setMessage('Follow error: ' + error.message);
  } else {
    setIsFollowing(!isFollowing);
if (!isFollowing) {
  setFollowCelebration(true);
  setTimeout(() => setFollowCelebration(false), 5000);
}
    const { data } = await supabase.rpc('get_site_stats');

    if (data) setSiteStats(data);
  }

  setFollowLoading(false);
}

async function likeProject(projectId) {
  if (!visitorId || likeLoading[projectId] || likedProjects[projectId]) return;

  setLikeLoading((prev) => ({ ...prev, [projectId]: true }));

  const { data, error } = await supabase.rpc('add_project_like', {
    p_project_id: projectId,
    p_visitor_id: visitorId,
  });

  if (error) {
    setMessage('Like error: ' + error.message);
  } else {
    setLikedProjects((prev) => ({ ...prev, [projectId]: true }));
    setProjectLikes((prev) => ({ ...prev, [projectId]: data }));
  }

  setLikeLoading((prev) => ({ ...prev, [projectId]: false }));
}

  async function loadProjects() {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      setMessage('Could not load projects: ' + error.message);
    } else {
      setProjects(data || []);
    }
    setLoading(false);
  }
async function loadSettings() {
  setSettingsLoading(true);

  const { data, error } = await supabase
    .from('site_settings')
    .select('*')
    .eq('id', 1)
    .maybeSingle();

  if (error) {
    setMessage('Settings loading failed: ' + error.message);
  } else if (data) {
    setSettings({ ...defaultSettings, ...data });
  }

  setSettingsLoading(false);
}

async function saveSettings(event) {
  event.preventDefault();

  if (!isAdmin) {
    setMessage('Admin access required.');
    return;
  }

  setSettingsSaving(true);
  setMessage('');

  let logoUrl = settings.logo_url;

  if (logoFile) {
    const safeName = logoFile.name.replace(/[^a-zA-Z0-9.-]/g, '-');
    const filePath = `${session.user.id}/logo-${Date.now()}-${safeName}`;

    const { error: uploadError } = await supabase.storage
      .from('portfolio')
      .upload(filePath, logoFile);

    if (uploadError) {
      setMessage('Logo upload failed: ' + uploadError.message);
      setSettingsSaving(false);
      return;
    }

    const { data: publicData } = supabase.storage
      .from('portfolio')
      .getPublicUrl(filePath);

    logoUrl = publicData.publicUrl;
  }

  let aboutImageUrl = settings.about_image_url;
  let aboutGalleryUrls = Array.isArray(settings.about_gallery)
    ? [...settings.about_gallery]
    : [];

  if (aboutImageFile) {
    const safeName = aboutImageFile.name.replace(/[^a-zA-Z0-9.-]/g, '-');
    const filePath = `${session.user.id}/about-${Date.now()}-${safeName}`;

    const { error: uploadError } = await supabase.storage
      .from('portfolio')
      .upload(filePath, aboutImageFile);

    if (uploadError) {
      setMessage('About image upload failed: ' + uploadError.message);
      setSettingsSaving(false);
      return;
    }

    const { data: publicData } = supabase.storage
      .from('portfolio')
      .getPublicUrl(filePath);

    aboutImageUrl = publicData.publicUrl;
  }

  for (const file of aboutGalleryFiles) {
    const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, '-');
    const filePath = `${session.user.id}/gallery-${Date.now()}-${safeName}`;

    const { error: uploadError } = await supabase.storage
      .from('portfolio')
      .upload(filePath, file);

    if (uploadError) {
      setMessage('Gallery image upload failed: ' + uploadError.message);
      setSettingsSaving(false);
      return;
    }

    const { data: publicData } = supabase.storage
      .from('portfolio')
      .getPublicUrl(filePath);

    aboutGalleryUrls.push(publicData.publicUrl);
  }

  
const payload = {
  ...settings,
  id: 1,
  logo_url: logoUrl,
  about_image_url: aboutImageUrl,
  about_gallery: aboutGalleryUrls,
  updated_at: new Date().toISOString(),
};


  const { data, error } = await supabase
    .from('site_settings')
    .upsert(payload, { onConflict: 'id' })
    .select()
    .single();

  if (error) {
    setMessage('Settings save failed: ' + error.message);
  } else {
    setSettings({ ...defaultSettings, ...data });
    setLogoFile(null);
    setAboutImageFile(null);
setAboutGalleryFiles([]);
    setMessage('Website settings saved successfully!');
  }

  setSettingsSaving(false);
}
  useEffect(() => {
    loadProjects();
loadSettings();
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, newSession) => setSession(newSession)
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  async function login(event) {
    event.preventDefault();
    setBusy(true);
    setMessage('');

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setMessage('Login failed: ' + error.message);
    } else if (data.user?.id !== ADMIN_ID) {
      await supabase.auth.signOut();
      setMessage('This account is not authorized as the site administrator.');
    } else {
      setSession(data.session);
      setMessage('Welcome to SASA ADMIN!');
    }

    setBusy(false);
  }


  async function addProject(event) {
    event.preventDefault();

    if (!isAdmin) {
      setMessage('Admin access required.');
      return;
    }

    if (!imageFile) {
      setMessage('Please choose a project image.');
      return;
    }

    setBusy(true);
    setMessage('');

    const safeName = imageFile.name.replace(/[^a-zA-Z0-9.-]/g, '-');
    const filePath = `${session.user.id}/${Date.now()}-${safeName}`;

    const { error: uploadError } = await supabase.storage
      .from('portfolio')
      .upload(filePath, imageFile);

    if (uploadError) {
      setMessage('Image upload failed: ' + uploadError.message);
      setBusy(false);
      return;
    }

    const { data: publicData } = supabase.storage
      .from('portfolio')
      .getPublicUrl(filePath);

    const galleryUrls = [];

    for (let i = 0; i < galleryFiles.length; i++) {
      const file = galleryFiles[i];
      const safeGalleryName = file.name.replace(/[^a-zA-Z0-9.-]/g, '-');
      const galleryPath = `${session.user.id}/project-gallery-${Date.now()}-${i}-${safeGalleryName}`;

      const { error: galleryUploadError } = await supabase.storage
        .from('portfolio')
        .upload(galleryPath, file);

      if (galleryUploadError) {
        setMessage('Gallery upload failed: ' + galleryUploadError.message);
        setBusy(false);
        return;
      }

      const { data: galleryPublicData } = supabase.storage
        .from('portfolio')
        .getPublicUrl(galleryPath);

      galleryUrls.push(galleryPublicData.publicUrl);
    }

    const { error: insertError } = await supabase
      .from('projects')
      .insert({
        title,
        category,
        image_url: publicData.publicUrl,
        video_url: videoUrl || null,
        gallery_urls: galleryUrls,
      });

    if (insertError) {
      setMessage('Could not save project: ' + insertError.message);
    } else {
      setTitle('');
      setCategory('Graphic Design');
      setVideoUrl('');
      setImageFile(null);
      setGalleryFiles([]);
      event.target.reset();
      setMessage('Project added successfully!');
      await loadProjects();
    }

    setBusy(false);
  }
 
async function saveEdit(event) {
  event.preventDefault();
  if (!isAdmin || !editing) return;

  setBusy(true);
  setMessage('');

  const existingGalleryUrls = Array.isArray(editing.gallery_urls)
    ? editing.gallery_urls
    : [];

  const newGalleryUrls = [];

  for (let i = 0; i < editGalleryFiles.length; i++) {
    const file = editGalleryFiles[i];
    const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, '-');
    const filePath = `${session.user.id}/project-gallery-${Date.now()}-${i}-${safeName}`;

    const { error: uploadError } = await supabase.storage
      .from('portfolio')
      .upload(filePath, file);

    if (uploadError) {
      setMessage('Gallery upload failed: ' + uploadError.message);
      setBusy(false);
      return;
    }

    const { data: publicData } = supabase.storage
      .from('portfolio')
      .getPublicUrl(filePath);

    newGalleryUrls.push(publicData.publicUrl);
  }

  const updatedGalleryUrls = [
    ...existingGalleryUrls,
    ...newGalleryUrls,
  ];

  const { error } = await supabase
    .from('projects')
    .update({
      title: editing.title,
      category: editing.category,
      video_url: editing.video_url || null,
      gallery_urls: updatedGalleryUrls,
    })
    .eq('id', editing.id);

  if (error) {
    setMessage('Update failed: ' + error.message);
  } else {
    setMessage('Project updated successfully!');
    setEditing(null);
    setEditGalleryFiles([]);
    await loadProjects();
  }

  setBusy(false);
}

  async function deleteProject(project) {
    if (!isAdmin) return;

    const confirmed = window.confirm(
      `Delete "${project.title}" permanently?`
    );
    if (!confirmed) return;

    setBusy(true);

    const { error } = await supabase
      .from('projects')
      .delete()
      .eq('id', project.id);

    if (error) {
      setMessage('Delete failed: ' + error.message);
    } else {
      if (project.image_url) {
        const marker = '/storage/v1/object/public/portfolio/';
        const path = project.image_url.split(marker)[1];

        if (path) {
          await supabase.storage.from('portfolio').remove([
            decodeURIComponent(path),
          ]);
        }
      }

      setMessage('Project deleted.');
      await loadProjects();
    }

    setBusy(false);
  }

  async function logout() {
    await supabase.auth.signOut();
    setSession(null);
    setAdminOpen(false);
    setMessage('Logged out.');
  }

  function getVideoEmbed(url) {
    if (!url) return null;

    try {
      const parsed = new URL(url);

      if (parsed.hostname.includes('youtu.be')) {
        return `https://www.youtube.com/embed/${parsed.pathname.slice(1)}`;
      }

      if (parsed.hostname.includes('youtube.com')) {
        const id = parsed.searchParams.get('v');
        if (id) return `https://www.youtube.com/embed/${id}`;

        if (parsed.pathname.includes('/embed/')) return url;
      }
    } catch {
      return null;
    }

    return null;
  }

  const arabic = language === 'ar';

  return (
    <div className="sasa-site" dir={arabic ? 'rtl' : 'ltr'}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Cairo:wght@400;500;600;700;800;900&display=swap');

        * { box-sizing: border-box; }
        body { margin: 0; background: #080908; }
        .sasa-site {
          min-height: 100vh;
          background: #080908;
          color: #f5f5f0;
          font-family: ${arabic ? "'Cairo'" : "'Inter'"}, sans-serif;
        }
        .sasa-wrap { width: min(1160px, 91%); margin: auto; }
        .sasa-nav {
          height: 82px; display: flex; align-items: center;
          justify-content: space-between; border-bottom: 1px solid #242820;
        }
        .sasa-logo { font-size: 25px; font-weight: 900; letter-spacing: 1px; }
      .sasa-logo span { color: var(--primary-color, #c6ff42); }
      .sasa-logo {
  animation: sasaLuxuryPulse 4s ease-in-out infinite;
  transform-origin: center;
  filter: drop-shadow(0 0 5px rgba(198, 255, 66, 0.18));
  transition: filter 0.4s ease;
}

.sasa-logo:hover {
  filter:
    drop-shadow(0 0 8px rgba(198, 255, 66, 0.45))
    drop-shadow(0 0 18px rgba(198, 255, 66, 0.2));
}

@keyframes sasaLuxuryPulse {
  0%, 100% {
    transform: scale(1);
    filter: drop-shadow(0 0 4px rgba(198, 255, 66, 0.15));
  }
  50% {
    transform: scale(1.035);
    filter: drop-shadow(0 0 12px rgba(198, 255, 66, 0.35));
  }
}
  .sasa-logo {
  position: relative;
  overflow: hidden;
}

.sasa-logo::after {
  content: "";
  position: absolute;
  top: -30%;
  left: -75%;
  width: 45%;
  height: 160%;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(255, 255, 255, 0.5),
    transparent
  );
  transform: skewX(-22deg);
  pointer-events: none;
  animation: sasaLogoShine 5.5s ease-in-out infinite;
}

@keyframes sasaLogoShine {
  0%, 65% {
    transform: translateX(0) skewX(-22deg);
    opacity: 0;
  }
  72% { opacity: 1; }
  100% {
    transform: translateX(420%) skewX(-22deg);
    opacity: 0;
  }
}
        .sasa-actions { display: flex; gap: 10px; align-items: center; }
        .sasa-btn {
          border: 1px solid #41483a; background: transparent; color: white;
          padding: 11px 17px; border-radius: 8px; cursor: pointer;
          font-weight: 700; font-family: inherit;
        }
       .sasa-btn:hover { border-color: var(--primary-color, #c6ff42); color: var(--primary-color, #c6ff42); }
        .sasa-primary { background: var(--primary-color, #c6ff42); color: #10120b; border-color: var(--primary-color, #c6ff42); }
        .sasa-primary:hover { background: #d6ff78; color: #10120b; }
       .sasa-hero { padding: 105px 0 90px; }

.sasa-hero-composition {
  display: grid;
  grid-template-columns: 1.05fr 0.95fr;
  align-items: center;
  gap: 25px;
  text-align: left;
}

.sasa-hero-copy {
  position: relative;
  z-index: 2;
}

.sasa-hero-buttons {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 18px;
  margin-top: 25px;
}

.sasa-hero-buttons a {
  display: inline-flex;
  text-decoration: none;
}

.sasa-hero-buttons .sasa-btn {
  margin: 0;
  min-height: 46px;
}

.sasa-hero {
  padding-bottom: 110px;
}
.sasa-hero-buttons > .sasa-about-button {
  margin-inline-start: 18px !important;
}

.sasa-hero-buttons {
  column-gap: 18px !important;
  row-gap: 18px !important;
}
.sasa-hero-portrait {
  position: relative;
  min-height: 450px;
  display: flex;
  align-items: center;
  justify-content: center;
  isolation: isolate;
}

.sasa-hero-portrait::before {
  content: "";
  position: absolute;
  width: 85%;
  height: 85%;
  border-radius: 50%;
  background: var(--primary-color, #c6ff42);
  filter: blur(100px);
  opacity: 0.17;
  z-index: -1;
}

.sasa-hero-portrait img {
  display: block;
  width: 100%;
  max-width: 480px;
  max-height: 570px;
  object-fit: contain;
  filter: drop-shadow(0 25px 45px rgba(0,0,0,0.65));
  -webkit-mask-image: linear-gradient(to right, transparent 0%, black 17%, black 88%, transparent 100%);
  mask-image: linear-gradient(to right, transparent 0%, black 17%, black 88%, transparent 100%);
}

@media (max-width: 750px) {
  .sasa-hero-composition {
    grid-template-columns: 1fr;
    text-align: center;
  }

  .sasa-hero-copy {
    order: 2;
  }

  .sasa-hero-portrait {
    order: 1;
    min-height: 300px;
  }

  .sasa-hero-portrait img {
    max-height: 390px;
  }

  .sasa-hero-buttons {
    justify-content: center;
  }
}

        .sasa-section h2 { font-size: clamp(30px, 5vw, 48px); margin: 0; font-weight: 900; }
        .sasa-section h2 span { color: #c6ff42; }
        .sasa-muted { color: #9a9e92; }
        .sasa-grid {
          display: grid; grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 22px;
        }
        .sasa-card {
          background: #11130f; border: 1px solid #282d23;
          border-radius: 13px; overflow: hidden;
        }
        .sasa-card img { width: 100%; aspect-ratio: 1/1; object-fit: contain; display: block; }
        .sasa-card-content { padding: 17px; }
        .sasa-card h3 { margin: 0 0 7px; font-size: 19px; }
        .sasa-category { color: #c6ff42; font-size: 12px; font-weight: 800; }
        .sasa-card-actions { display: flex; gap: 8px; margin-top: 13px; }
        .sasa-about {
          background: #11130f; border: 1px solid #282d23;
          border-radius: 16px; padding: 35px; margin-bottom: 75px;
        }
        .sasa-about p { color: #a6a99e; line-height: 2; max-width: 760px; }
        .sasa-footer {
          border-top: 1px solid #282d23; padding: 30px 0;
          color: #8e9386; font-size: 13px;
        }
.sasa-modal-bg {
  position: fixed;
  inset: 0;
  background: rgba(5, 8, 5, 0.38);;
 backdrop-filter: blur(24px);
-webkit-backdrop-filter: blur(24px);
  z-index: 20;
  display: grid;
  place-items: center;
  padding: 18px;
  overflow-y: auto;
  animation: sasaBlurIn 0.3s ease;
}

.sasa-modal {
  background: rgba(18, 21, 17, 0.82);
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  border: 1px solid rgba(198, 255, 66, 0.25);
  border-radius: 20px;
  padding: 27px;
  width: min(520px, 100%);
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 25px 80px rgba(0, 0, 0, 0.55),
              0 0 30px rgba(198, 255, 66, 0.06);
}

@keyframes sasaBlurIn {
  from {
    opacity: 0;
    backdrop-filter: blur(0px);
  }
  to {
    opacity: 1;
    backdrop-filter: blur(24px);
  }
}

.sasa-tag {
  border: 1px solid #424b32;
  border-radius: 15px;
  padding: 8px 14px;
}
        .sasa-modal h2 { margin-top: 0; }
        .sasa-field { display: grid; gap: 7px; margin: 15px 0; }
        .sasa-field label { color: #c5c9bb; font-size: 13px; font-weight: 700; }
        .sasa-field input, .sasa-field select {
          width: 100%; padding: 13px; border-radius: 8px;
          border: 1px solid #41483a; background: #090b08; color: white;
          font: inherit; outline: none;
        }
        .sasa-field input:focus, .sasa-field select:focus { border-color: #c6ff42; }
        .sasa-message { color: #c6ff42; margin: 12px 0; font-size: 14px; }
        .sasa-video { width: 100%; aspect-ratio: 16/9; border: 0; margin-top: 12px; }
        .sasa-empty {
          border: 1px dashed #41483a; border-radius: 12px;
          padding: 45px 20px; text-align: center; color: #999f8d;
        }
        @media (max-width: 750px) {
          .sasa-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
          .sasa-hero { padding: 75px 0 60px; }
          .sasa-hero h1 { letter-spacing: -2px; }
          .sasa-section-head { align-items: start; flex-direction: column; }
        }
        @media (max-width: 480px) {
          .sasa-grid { grid-template-columns: 1fr; }
          .sasa-nav { height: 70px; }
          .sasa-logo { font-size: 20px; }
          .sasa-btn { padding: 9px 11px; font-size: 12px; }
          .sasa-about { padding: 23px; }
        }

/* DYNAMIC WEBSITE THEME */
body {
  background: var(--background-color, #090b09) !important;
}

.sasa-site {
  background: var(--background-color, #090b09) !important;
  color: var(--text-color, #f1f2ec) !important;
}
.sasa-brand-marquee {
  position: relative;
  left: 0;
  right: 0;
  top: auto;
  margin-top: 30px;
  height: 20px;
  overflow: hidden;
  pointer-events: none;
  z-index: 1;
}

.sasa-brand-track {
  display: flex;
  width: max-content;
  direction: ltr;
  animation: sasaMarquee 24s linear infinite;
}

.sasa-brand-track span {
  flex: 0 0 auto;
  white-space: nowrap;
  padding-right: 70px;
  color: var(--primary-color, #c6ff42);
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 1px;
  opacity: 0.65;
}

@keyframes sasaMarquee {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(-50%);
  }
}

.sasa-logo,
.sasa-actions {
  position: relative;
  z-index: 2;
}

@media (max-width: 480px) {
  .sasa-brand-marquee {
    top: 48px;
  }
}
.sasa-logo span,
.sasa-btn:hover,
.sasa-tag,
.sasa-hero h1 span,
.sasa-section h2 span,
.sasa-category,
.sasa-message,
.sasa-field input:focus,
.sasa-field select:focus {
  color: var(--primary-color, #c6ff42) !important;
}

.sasa-tag,
.sasa-btn:hover,
.sasa-field input:focus,
.sasa-field select:focus {
  border-color: var(--primary-color, #c6ff42) !important;
}

.sasa-primary {
  background: var(--primary-color, #c6ff42) !important;
  border-color: var(--primary-color, #c6ff42) !important;
  color: #10120b !important;
}

.sasa-section h2 span {
  color: var(--primary-color, #c6ff42) !important;
}

      `}</style>

      <div className="sasa-wrap">
        <nav className="sasa-nav">
          <div className="sasa-logo">
  {settings.logo_url ? (
    <img
      src={settings.logo_url}
      alt={settings.site_name}
      style={{ maxWidth: 150, maxHeight: 55, objectFit: 'contain' }}
    />
  ) : (
    settings.site_name
  )}
</div>

          <div className="sasa-actions">
            <button className="sasa-btn" onClick={() => setLanguage(arabic ? 'en' : 'ar')}>
              {arabic ? 'English' : 'عربي'}
            </button>
            <button className="sasa-btn sasa-primary" onClick={() => setAdminOpen(true)}>
              {arabic ? 'لوحة التحكم' : 'ADMIN'}
            </button>
          </div>
        </nav>
 <div className="sasa-brand-marquee">
            <div className="sasa-brand-track">
              <span dir={arabic ? 'rtl' : 'ltr'}>
                {arabic
                  ? 'صاصا ديزاين — حيث يتحول الإبداع إلى هوية بصرية — تصميم جرافيك • مونتاج فيديو • إخراج إبداعي'
                  : 'SASA DESIGN — WHERE CREATIVITY MEETS VISUAL IDENTITY — GRAPHIC DESIGN • VIDEO EDITING • CREATIVE DIRECTION'}
              </span>
              <span dir={arabic ? 'rtl' : 'ltr'} aria-hidden="true">
                {arabic
                  ? 'صاصا ديزاين — حيث يتحول الإبداع إلى هوية بصرية — تصميم جرافيك • مونتاج فيديو • إخراج إبداعي'
                  : 'SASA DESIGN — WHERE CREATIVITY MEETS VISUAL IDENTITY — GRAPHIC DESIGN • VIDEO EDITING • CREATIVE DIRECTION'}
              </span>
            </div>
          </div>
<header className="sasa-hero">
  <div className="sasa-hero-composition">

    <div className="sasa-hero-copy">
      <span className="sasa-tag">
        CREATIVE DESIGNER & VIDEO EDITOR
      </span>

      <h1>{settings.hero_title}</h1>

      <p>
        {arabic
          ? 'أهلاً بك في معرض أعمال SASA DESIGN. تصميمات إبداعية ومونتاج فيديو بهوية بصرية مميزة.'
          : settings.hero_description}
      </p>

     
<div
  className="sasa-hero-buttons"
  style={{
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: '16px',
    marginTop: '30px',
    width: 'fit-content'
  }}
>
  <a href="#projects" className="sasa-hero-button-link">
    <button className="sasa-btn sasa-primary">
      {arabic ? 'شاهد أعمالي' : 'EXPLORE MY WORK'} ↗
    </button>
  </a>

  <button
    type="button"
    className="sasa-btn sasa-about-button"
    onClick={() => setAboutModalOpen(true)}
  >
    {arabic ? 'اعرف أكتر عن حودا صاصا' : 'MORE ABOUT HOUDA SASA'} ↗
   </button>
</div>
</div>

{settings.about_image_url && (
      <div className="sasa-hero-portrait">
        <img
          src={settings.about_image_url}
          alt="HOUDA SASA"
        />
      </div>
    )}

  </div>
</header>

<section className="sasa-section" id="sasa-community">
  <div className="sasa-section-head">
    <div>
      <span className="sasa-tag">SASA COMMUNITY</span>
      <h2>
        {arabic ? <>كن <span>من المتابعين</span></> : <>JOIN THE <span>COMMUNITY.</span></>}
      </h2>
    </div>
    <button
      className="sasa-btn sasa-primary"
      onClick={toggleFollow}
      disabled={!visitorId || followLoading}
    >
      {followLoading
        ? (arabic ? 'انتظر...' : 'PLEASE WAIT...')
        : isFollowing
          ? (arabic ? '✓ تتابعني' : '✓ FOLLOWING')
          : (arabic ? '+ متابعة' : '+ FOLLOW')}
    </button>
  </div>

   {(settings.community_stats_public || isAdmin) && (
    <div className="sasa-section-head">
      <div>
        <span className="sasa-tag">{arabic ? 'المتابعون' : 'FOLLOWERS'}</span>
        <h2>{siteStats.followers.toLocaleString()}</h2>
      </div>
      <div>
        <span className="sasa-tag">{arabic ? 'إجمالي الزيارات' : 'TOTAL VISITS'}</span>
        <h2>{siteStats.total_visits.toLocaleString()}</h2>
      </div>
      <div>
        <span className="sasa-tag">{arabic ? 'زيارات اليوم' : "TODAY'S VISITS"}</span>
        <h2>{siteStats.today_visits.toLocaleString()}</h2>
      </div>
    </div>
  )}
</section>

{followCelebration && (
  <div
    onClick={() => setFollowCelebration(false)}
    style={{
      position: 'fixed',
      inset: 0,
      zIndex: 200000,
      background: 'rgba(0,0,0,0.72)',
      backdropFilter: 'blur(16px)',
      WebkitBackdropFilter: 'blur(16px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 20
    }}
  >
    <style>{`
      @keyframes sasaConfetti {
        0% { transform: translateY(-10vh) rotate(0deg); opacity: 1; }
        100% { transform: translateY(110vh) rotate(720deg); opacity: 0; }
      }
      @keyframes sasaWelcome {
        0% { transform: scale(0.65); opacity: 0; }
        70% { transform: scale(1.06); opacity: 1; }
        100% { transform: scale(1); opacity: 1; }
      }
      @keyframes sasaGlow {
        0%, 100% { box-shadow: 0 0 20px rgba(198,255,66,0.15); }
        50% { box-shadow: 0 0 55px rgba(198,255,66,0.45); }
      }
    `}</style>

    {Array.from({ length: 32 }).map((_, i) => (
      <span
        key={i}
        style={{
          position: 'absolute',
          top: '-20px',
          left: `${(i * 37) % 100}%`,
          width: i % 3 === 0 ? 10 : 7,
          height: i % 3 === 0 ? 15 : 9,
          borderRadius: 3,
          background: ['#C6FF42', '#ffffff', '#ffcc33', '#ff5c8a', '#42d9ff'][i % 5],
          animation: `sasaConfetti ${3 + (i % 4)}s linear ${(i % 8) * 0.18}s infinite`
        }}
      />
    ))}

    <div
      onClick={(e) => e.stopPropagation()}
      style={{
        position: 'relative',
        zIndex: 2,
        width: '100%',
        maxWidth: 480,
        padding: '45px 25px',
        textAlign: 'center',
        background: 'rgba(17,21,17,0.92)',
        border: '1px solid #C6FF42',
        borderRadius: 25,
        animation: 'sasaWelcome 0.65s ease, sasaGlow 2s infinite'
      }}
    >
      <div style={{ fontSize: 65, marginBottom: 15 }}>
        🎉
      </div>

      <div style={{
        color: '#C6FF42',
        fontSize: 13,
        letterSpacing: 4,
        fontWeight: 900,
        marginBottom: 15
      }}>
        SASA COMMUNITY
      </div>

      <h2 style={{
        color: '#fff',
        fontSize: 30,
        margin: '0 0 15px'
      }}>
        {arabic ? 'نورت عيلتنا! ❤️' : 'WELCOME TO THE FAMILY! ❤️'}
      </h2>

      <p style={{
        color: '#d0d0d0',
        fontSize: 16,
        lineHeight: 1.8,
        marginBottom: 25
      }}>
        {arabic
          ? 'مبسوطين إنك بقيت جزء من مجتمع SASA DESIGN. وجودك يشرفنا!'
          : 'You are now part of SASA DESIGN community. We are happy to have you!'}
      </p>

      <button
        type="button"
        onClick={() => setFollowCelebration(false)}
        style={{
          background: '#C6FF42',
          color: '#090B09',
          border: 0,
          borderRadius: 30,
          padding: '13px 35px',
          fontWeight: 900,
          fontSize: 15,
          cursor: 'pointer'
        }}
      >
        {arabic ? 'يلا بينا 🔥' : "LET'S GO 🔥"}
      </button>
    </div>
  </div>
)}

       <section className="sasa-section" id="projects" style={{ paddingTop: '50px' }}>
        
          <div className="sasa-section-head">
            <div>
              <span className="sasa-tag">PORTFOLIO</span>
              <h2>{arabic ? <>أحدث <span>أعمالي</span></> : <>SELECTED <span>WORKS.</span></>}</h2>
            </div>
            <p className="sasa-muted">{projects.length} PROJECTS</p>
          </div>

          <div style={{
  display: 'flex',
  flexWrap: 'wrap',
  gap: 10,
  marginBottom: 25
}}>
  {['All', 'Graphic Design', 'Video Editing', 'Logo Design', 'Social Media', 'Other'].map((category) => (
    <button
      key={category}
      type="button"
      onClick={() => setActiveProjectCategory(category)}
      style={{
        padding: '9px 16px',
        borderRadius: 30,
        border: activeProjectCategory === category ? '1px solid #C6FF42' : '1px solid #444',
        background: activeProjectCategory === category ? '#C6FF42' : 'transparent',
        color: activeProjectCategory === category ? '#090B09' : '#F1F2EC',
        fontWeight: 800,
        cursor: 'pointer'
      }}
    >
      {category === 'All' ? (arabic ? '\u0643\u0644 \u0627\u0644\u0623\u0639\u0645\u0627\u0644' : 'ALL') : category}
    </button>
  ))}
</div>
{loading ? (
            <div className="sasa-empty">Loading projects...</div>
          ) : projects.length === 0 ? (
            <div className="sasa-empty">
              {arabic ? 'لسه مفيش مشاريع مضافة. أضف أول مشروع من لوحة التحكم.' : 'No projects yet. Add your first project from the admin panel.'}
            </div>
          ) : (
            <div className="sasa-grid">
              {projects
  .filter((project) =>
    activeProjectCategory === 'All' ||
    project.category === activeProjectCategory
  )
  .map((project) => (
                <article className="sasa-card" key={project.id}>
                  {project.image_url && (
                    <img
  src={project.image_url}
  alt={project.title}
  loading="lazy"
  onClick={() => {
  setSelectedProjectImageIndex(0);
  setSelectedProject(project);
}}
  style={{ cursor: 'pointer' }}
/>
                  )}
                  <div className="sasa-card-content">
                    <div className="sasa-category">{project.category}</div>
                    <h3
  onClick={() => {
  setSelectedProjectImageIndex(0);
  setSelectedProject(project);
}}
  style={{ cursor: 'pointer' }}
>
  {project.title}
</h3>
<div style={{
  display: 'flex',
  alignItems: 'center',
  gap: 9,
  margin: '12px 0 18px'
}}>
  <button
    type="button"
    onClick={() => likeProject(project.id)}
    disabled={!visitorId || likeLoading[project.id] || likedProjects[project.id]}
    style={{
      background: 'transparent',
      border: 'none',
      color: likedProjects[project.id] ? '#ff4d6d' : '#ffffff',
      fontSize: 23,
      cursor: likedProjects[project.id] ? 'default' : 'pointer',
      padding: 0,
      transition: 'transform 0.2s ease'
    }}
  >
    {likedProjects[project.id] ? '\u2764\uFE0F' : '\u2661'}
  </button>
  {settings.project_likes_public && (
    <span style={{ color: '#C6FF42', fontWeight: 800 }}>
      {projectLikes[project.id] || 0}
    </span>
  )}
</div>

                    {getVideoEmbed(project.video_url) && (
                      <iframe
                        className="sasa-video"
                        src={getVideoEmbed(project.video_url)}
                        title={project.title}
                        allowFullScreen
                      />
                    )}

                    {isAdmin && (
                      <div className="sasa-card-actions">
                        <button className="sasa-btn" onClick={() => setEditing({ ...project })}>
                          Edit
                        </button>
                        <button className="sasa-btn" onClick={() => deleteProject(project)} disabled={busy}>
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        
{aboutModalOpen && (
  <div
    onClick={() => setAboutModalOpen(false)}
    style={{
      position: 'fixed',
      inset: 0,
      zIndex: 99999,
      background: 'rgba(5, 8, 5, 0.45)',
backdropFilter: 'blur(18px)',
WebkitBackdropFilter: 'blur(18px)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      padding: 20,
      overflowY: 'auto',
    }}
  >
    <div
      onClick={(e) => e.stopPropagation()}
      style={{
        background: 'rgba(17, 21, 17, 0.78)',
backdropFilter: 'blur(24px)',
WebkitBackdropFilter: 'blur(24px)',
boxShadow: '0 25px 80px rgba(0,0,0,0.55)',
        color: '#fff',
        width: '100%',
        maxWidth: 900,
        maxHeight: '90vh',
        overflowY: 'auto',
        padding: 25,
        borderRadius: 18,
        border: '1px solid #C6FF42',
        position: 'relative',
      }}
    >
      <button
        type="button"
        onClick={() => setAboutModalOpen(false)}
        style={{
          position: 'sticky',
          top: 0,
          float: 'right',
          background: '#C6FF42',
          color: '#000',
          border: 0,
          borderRadius: 8,
          padding: '10px 16px',
          cursor: 'pointer',
          fontWeight: 'bold',
        }}
      >
        ✕
      </button>

      <span className="sasa-tag">ABOUT SASA</span>

      <h2>
        {settings.about_name || (arabic ? 'أنا صانع أفكار بصرية.' : 'I CREATE VISUAL IMPACT.')}
      </h2>

      {settings.about_role && <h3>{settings.about_role}</h3>}

      <p>{settings.about_bio || settings.about_text}</p>

      {settings.about_image_url && (
        <div className="sasa-about-profile">
          <img
            src={settings.about_image_url}
            alt={settings.about_name || 'SASA'}
            style={{ width: '100%', maxWidth: 350, borderRadius: 16, objectFit: 'cover' }}
          />
        </div>
      )}

      {Array.isArray(settings.about_gallery) && settings.about_gallery.length > 0 && (
        <div className="sasa-about-gallery">
          {settings.about_gallery.map((image, index) => (
            <img
              key={index}
              src={image}
              alt={`SASA Gallery ${index + 1}`}
              style={{ width: '100%', maxWidth: 250, borderRadius: 12, objectFit: 'cover' }}
            />
          ))}
        </div>
      )}
    </div>
  </div>
)}
{selectedProject && (
  <div
    onClick={() => setSelectedProject(null)}
    style={{
      position: 'fixed',
      inset: 0,
      zIndex: 100000,
      background: 'rgba(5, 8, 5, 0.45)',
backdropFilter: 'blur(18px)',
WebkitBackdropFilter: 'blur(18px)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      padding: 20,
      overflowY: 'auto',
    }}
  >
    <div
      onClick={(e) => e.stopPropagation()}
      style={{
        width: '100%',
        maxWidth: 900,
        maxHeight: '90vh',
        overflowY: 'auto',
        background: 'rgba(17, 21, 17, 0.78)',
backdropFilter: 'blur(24px)',
WebkitBackdropFilter: 'blur(24px)',
boxShadow: '0 25px 80px rgba(0,0,0,0.55)',
        border: '1px solid #C6FF42',
        borderRadius: 18,
        padding: 20,
        position: 'relative',
      }}
    >
      <button
        type="button"
        onClick={() => setSelectedProject(null)}
        style={{
          float: 'right',
          background: '#C6FF42',
          color: '#000',
          border: 0,
          borderRadius: 8,
          padding: '10px 16px',
          cursor: 'pointer',
          fontWeight: 'bold',
        }}
      >
        ✕
      </button>

      <h2>{selectedProject.title}</h2>
      <p>{selectedProject.category}</p>

     
{(() => {
  const projectImages = [
    selectedProject.image_url,
    ...(Array.isArray(selectedProject.gallery_urls)
      ? selectedProject.gallery_urls
      : [])
  ].filter(Boolean);

  const currentIndex = Math.min(
    selectedProjectImageIndex,
    projectImages.length - 1
  );

  return (
    <div style={{ marginTop: 20 }}>
      {projectImages.length > 0 && (
        <>
          <div style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: 250,
            background: 'rgba(0,0,0,0.25)',
            borderRadius: 14,
            padding: 10
          }}>
            <img
              src={projectImages[currentIndex]}
              alt={`${selectedProject.title} ${currentIndex + 1}`}
              style={{
                width: '100%',
                maxHeight: '60vh',
                objectFit: 'contain',
                borderRadius: 10
              }}
            />

            {projectImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setSelectedProjectImageIndex(
                    (currentIndex - 1 + projectImages.length) % projectImages.length
                  )}
                  style={{
                    position: 'absolute',
                    left: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: '#C6FF42',
                    color: '#000',
                    border: 0,
                    borderRadius: '50%',
                    width: 42,
                    height: 42,
                    fontSize: 24,
                    cursor: 'pointer'
                  }}
                >
                  ‹
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedProjectImageIndex(
                    (currentIndex + 1) % projectImages.length
                  )}
                  style={{
                    position: 'absolute',
                    right: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: '#C6FF42',
                    color: '#000',
                    border: 0,
                    borderRadius: '50%',
                    width: 42,
                    height: 42,
                    fontSize: 24,
                    cursor: 'pointer'
                  }}
                >
                  ›
                </button>
              </>
            )}
          </div>

          <p style={{ textAlign: 'center', color: '#C6FF42' }}>
            {currentIndex + 1} / {projectImages.length}
          </p>

          {projectImages.length > 1 && (
            <div style={{
              display: 'flex',
              gap: 10,
              overflowX: 'auto',
              padding: '10px 0'
            }}>
              {projectImages.map((image, index) => (
                <img
                  key={index}
                  src={image}
                  alt={`Thumbnail ${index + 1}`}
                  onClick={() => setSelectedProjectImageIndex(index)}
                  style={{
                    width: 75,
                    height: 75,
                    flexShrink: 0,
                    objectFit: 'cover',
                    borderRadius: 8,
                    cursor: 'pointer',
                    border: index === currentIndex
                      ? '2px solid #C6FF42'
                      : '2px solid transparent',
                    opacity: index === currentIndex ? 1 : 0.6
                  }}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
})()}
    </div>
  </div>
)}

       {editing && (
  <div
    className="sasa-modal-bg"
    onClick={() => {
      setEditing(null);
      setEditGalleryFiles([]);
    }}
  >
    <form
      className="sasa-modal"
      onSubmit={saveEdit}
      onClick={(e) => e.stopPropagation()}
    >
      <h2>EDIT PROJECT</h2>
{(editing.image_url || (Array.isArray(editing.gallery_urls) && editing.gallery_urls.length > 0)) && (
  <div className="sasa-field">
    <label>CURRENT PROJECT IMAGES</label>

    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))',
      gap: 12,
    }}>
      {editing.image_url && (
  <div style={{
    position: 'relative',
    border: '1px solid #b58b45',
    borderRadius: 10,
    overflow: 'hidden',
  }}>
    <img
      src={editing.image_url}
      alt="Project cover"
      style={{
        width: '100%',
        height: 110,
        objectFit: 'contain',
        display: 'block',
      }}
    />
    <div style={{
      padding: 6,
      textAlign: 'center',
      fontSize: 11,
      color: '#d6b46a',
    }}>
      COVER IMAGE
    </div>
  </div>
)}
      {editing.gallery_urls.map((imageUrl, index) => (
        <div key={`${imageUrl}-${index}`} style={{
          position: 'relative',
          border: '1px solid #41483a',
          borderRadius: 10,
          overflow: 'hidden',
        }}>
          <img
            src={imageUrl}
            alt={`Project image ${index + 1}`}
            style={{
              width: '100%',
              height: 110,
              objectFit: 'contain',
              display: 'block',
            }}
          />

          <button
            type="button"
            className="sasa-btn"
            style={{ width: '100%', borderRadius: 0 }}
            onClick={() => setEditing({
              ...editing,
              gallery_urls: editing.gallery_urls.filter(
                (_, i) => i !== index
              ),
            })}
          >
            REMOVE
          </button>
        </div>
      ))}
    </div>
  </div>
)}
      <div className="sasa-field">
        <label>Project title</label>
        <input
          value={editing.title || ''}
          onChange={(e) =>
            setEditing({ ...editing, title: e.target.value })
          }
          required
        />
      </div>

      <div className="sasa-field">
        <label>Category</label>
        <select
          value={editing.category || 'Graphic Design'}
          onChange={(e) =>
            setEditing({ ...editing, category: e.target.value })
          }
        >
          <option>Graphic Design</option>
          <option>Video Editing</option>
          <option>Logo Design</option>
          <option>Social Media</option>
          <option>Other</option>
        </select>
      </div>

      <div className="sasa-field">
        <label>YouTube video URL (optional)</label>
        <input
          type="url"
          value={editing.video_url || ''}
          onChange={(e) =>
            setEditing({ ...editing, video_url: e.target.value })
          }
          placeholder="https://www.youtube.com/watch?v=..."
        />
      </div>

      <div className="sasa-field">
        <label>Add More Project Images</label>
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={(e) =>
            setEditGalleryFiles(Array.from(e.target.files || []))
          }
        />
      </div>

      <button
        className="sasa-btn sasa-primary"
        type="submit"
        disabled={busy}
      >
        {busy ? 'Saving...' : 'SAVE CHANGES'}
      </button>

      <button
        className="sasa-btn"
        type="button"
        style={{ marginTop: 10 }}
        onClick={() => {
          setEditing(null);
          setEditGalleryFiles([]);
        }}
      >
        CANCEL
      </button>

      {message && <p className="sasa-message">{message}</p>}
    </form>
  </div>
)}
<footer className="sasa-footer">
  <div className="sasa-logo">
    {settings.logo_url ? (
      <img
        src={settings.logo_url}
        alt={settings.site_name}
        style={{ maxWidth: 150, maxHeight: 55, objectFit: 'contain' }}
      />
    ) : (
      settings.site_name
    )}
  </div>

  <p>© {new Date().getFullYear()} {settings.site_name}. All rights reserved.</p>
  <p>LET'S CREATE SOMETHING AMAZING.</p>

  {settings.phone && (
    <p>Phone: <a href={`tel:${settings.phone}`}>{settings.phone}</a></p>
  )}

  {settings.whatsapp && (
    <p>
      WhatsApp: <a href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noreferrer">
        Contact me
      </a>
    </p>
  )}

  <div className="sasa-social-links">
    {settings.instagram_url && <a href={settings.instagram_url} target="_blank" rel="noreferrer">Instagram</a>}
    {settings.facebook_url && <a href={settings.facebook_url} target="_blank" rel="noreferrer">Facebook</a>}
    {settings.youtube_url && <a href={settings.youtube_url} target="_blank" rel="noreferrer">YouTube</a>}
  </div>
</footer>

      </div> 

      {adminOpen && (
        <div className="sasa-modal-bg" onClick={() => setAdminOpen(false)}>
          <div className="sasa-modal" onClick={(event) => event.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
              <h2>SASA ADMIN</h2>
              <button className="sasa-btn" onClick={() => setAdminOpen(false)}>✕</button>
            </div>

            {isAdmin ? (
              <>
                <p className="sasa-message">Administrator access confirmed.</p>
                <hr style={{ borderColor: '#41483a', margin: '25px 0' }} />



<form onSubmit={saveSettings}>
  <div className="sasa-field">
    <label>Website Name</label>
    <input
      value={settings.site_name}
      onChange={(e) => setSettings({ ...settings, site_name: e.target.value })}
      required
    />
  </div>

<div className="sasa-field">
  <label>Primary Color</label>
  <input
    type="color"
    value={settings.primary_color}
    onChange={(e) => setSettings({ ...settings, primary_color: e.target.value })}
  /><h2>WEBSITE SETTINGS</h2>
</div>

<div className="sasa-field">
  <label>Background Color</label>
  <input
    type="color"
    value={settings.background_color}
    onChange={(e) => setSettings({ ...settings, background_color: e.target.value })}
  />
</div>

<div className="sasa-field">
  <label>Text Color</label>
  <input
    type="color"
    value={settings.text_color}
    onChange={(e) => setSettings({ ...settings, text_color: e.target.value })}
  />
</div>

  <div className="sasa-field">
    <label>Upload Logo</label>
    <input
      type="file"
      accept="image/*"
      onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
    />
  </div>

  <div className="sasa-field">
    <label>Main Heading</label>
    <input
      value={settings.hero_title}
      onChange={(e) => setSettings({ ...settings, hero_title: e.target.value })}
    />
  </div>

  <div className="sasa-field">
    <label>Website Description</label>
    <input
      value={settings.hero_description}
      onChange={(e) => setSettings({ ...settings, hero_description: e.target.value })}
    />
  </div>

  
<div className="sasa-field">
  <label>About Description</label>
  <input
    value={settings.about_text}
    onChange={(e) => setSettings({ ...settings, about_text: e.target.value })}
  />
</div>

<div className="sasa-field">
  <label>About Name</label>
  <input
    value={settings.about_name}
    onChange={(e) => setSettings({ ...settings, about_name: e.target.value })}
    placeholder="Your Name"
  />
</div>

<div className="sasa-field">
  <label>About Role</label>
  <input
    value={settings.about_role}
    onChange={(e) => setSettings({ ...settings, about_role: e.target.value })}
    placeholder="Graphic Designer & Video Editor"
  />
</div>

<div className="sasa-field">
  <label>About Bio</label>


<div className="sasa-field">
  <label>About Profile Image</label>
  <input
    type="file"
    accept="image/*"
    onChange={(e) => setAboutImageFile(e.target.files[0])}
  />
</div>

<div className="sasa-field">
  <label>About Gallery Images</label>
  {Array.isArray(settings.about_gallery) && settings.about_gallery.length > 0 && (
  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 15 }}>
    {settings.about_gallery.map((image, index) => (
      <div key={index}>
        <img
          src={image}
          alt={`About ${index + 1}`}
          style={{ width: 110, height: 110, objectFit: 'cover', borderRadius: 10 }}
        />
        <button
          type="button"
          onClick={() => setSettings(prev => ({
            ...prev,
            about_gallery: prev.about_gallery.filter((_, i) => i !== index)
          }))}
        >
          Remove
        </button>
      </div>
    ))}
  </div>
)}
  <input
    type="file"
    accept="image/*"
    multiple
    onChange={(e) => setAboutGalleryFiles(Array.from(e.target.files))}
  />
</div>


  <textarea
    value={settings.about_bio}
    onChange={(e) => setSettings({ ...settings, about_bio: e.target.value })}
    placeholder="Write about yourself..."
  />
</div>

  <div className="sasa-field">
    <label>Phone Number</label>
    <input
      value={settings.phone}
      onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
      placeholder="01xxxxxxxxx"
    />
  </div>

  <div className="sasa-field">
    <label>WhatsApp Number</label>
    <input
      value={settings.whatsapp}
      onChange={(e) => setSettings({ ...settings, whatsapp: e.target.value })}
      placeholder="201xxxxxxxxx"
    />
  </div>

  <div className="sasa-field">
    <label>Instagram Link</label>
    <input
      value={settings.instagram_url}
      onChange={(e) => setSettings({ ...settings, instagram_url: e.target.value })}
      placeholder="https://instagram.com/..."
    />
  </div>

  <div className="sasa-field">
    <label>Facebook Link</label>
    <input
      value={settings.facebook_url}
      onChange={(e) => setSettings({ ...settings, facebook_url: e.target.value })}
      placeholder="https://facebook.com/..."
    />
  </div>

  <div className="sasa-field">
    <label>YouTube Link</label>
    <input
      value={settings.youtube_url}
      onChange={(e) => setSettings({ ...settings, youtube_url: e.target.value })}
      placeholder="https://youtube.com/..."
    />
  </div>

 
<div className="sasa-field">
  <label>Community Statistics Visibility</label>
  <select
    value={settings.community_stats_public ? 'public' : 'admin'}
    onChange={(e) =>
      setSettings({
        ...settings,
        community_stats_public: e.target.value === 'public',
      })
    }
  >
    <option value="public">Show to Everyone</option>
    <option value="admin">Admin Only</option>
  </select>
</div>

<div className="sasa-field">
  <label>Project Likes Count Visibility</label>
  <select
    value={settings.project_likes_public ? 'public' : 'hidden'}
    onChange={(e) =>
      setSettings({
        ...settings,
        project_likes_public: e.target.value === 'public',
      })
    }
  >
    <option value="public">Show to Everyone</option>
    <option value="hidden">Hide Likes Count</option>
  </select>
</div>

<button
  className="sasa-btn sasa-primary"
  type="submit"
  disabled={settingsSaving || settingsLoading}
>
  {settingsSaving ? 'SAVING...' : 'SAVE WEBSITE SETTINGS'}
</button>

</form>

<hr style={{ borderColor: '#41483a', margin: '25px 0' }} />
                <form onSubmit={addProject}>
                  <div className="sasa-field">
                    <label>Project title</label>
                    <input value={title} onChange={(e) => setTitle(e.target.value)} required />
                  </div>

                  <div className="sasa-field">
                    <label>Category</label>
                    <select value={category} onChange={(e) => setCategory(e.target.value)}>
                      <option>Graphic Design</option>
                      <option>Video Editing</option>
                      <option>Logo Design</option>
                      <option>Social Media</option>
                      <option>Other</option>
                    </select>
                  </div>

                  <div className="sasa-field">
                    <label>Project image</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                      required
                    />
                  </div>
<div className="sasa-field">
  <label>Project Gallery (Multiple Images)</label>
  <input
    type="file"
    accept="image/*"
    multiple
    onChange={(e) => setGalleryFiles(Array.from(e.target.files || []))}
  />
</div>
                  <div className="sasa-field">
                    <label>YouTube video URL (optional)</label>
                    <input
                      type="url"
                      value={videoUrl}
                      onChange={(e) => setVideoUrl(e.target.value)}
                      placeholder="https://www.youtube.com/watch?v=..."
                    />
                  </div>

                  <button className="sasa-btn sasa-primary" type="submit" disabled={busy}>
                    {busy ? 'Please wait...' : 'ADD PROJECT'}
                  </button>
                </form>
                <button className="sasa-btn" style={{ marginTop: 15 }} onClick={logout}>
                  LOG OUT
                </button>
              </>
            ) : (
              <form onSubmit={login}>
                <p className="sasa-muted">Sign in with your administrator account.</p>
                <div className="sasa-field">
                  <label>Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="username"
                    required
                  />
                </div>
                <div className="sasa-field">
                  <label>Password</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                  />
                </div>
                <button className="sasa-btn sasa-primary" type="submit" disabled={busy}>
  {busy ? 'Signing in...' : 'LOGIN'}
</button>
                </form>
              )}
            </div>
          </div>
        )}
    </div>
  );
}
