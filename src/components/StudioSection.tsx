import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  BookOpen,
  Calendar,
  Camera,
  CloudUpload,
  Download,
  Flame,
  Lock,
  Pin,
  Save,
  Settings,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import type {
  AccentTheme,
  CampusEvent,
  CampusUpdate,
  EventCategory,
  GitHubPublishConfig,
  MemoryItem,
  ShoutoutItem,
  ShoutoutVibe,
  SiteData,
  StudentProfile,
  StudentRoleTag,
  StudyFormat,
  StudyResource,
  StudyType,
  UpdateCategory,
} from '../types';
import { fileToBase64, makeId } from '../lib/utils';

type StudioTab = 'updates' | 'study' | 'students' | 'memories' | 'events' | 'settings';

interface StudioSectionProps {
  data: SiteData;
  isLocalDev: boolean;
  githubConfig: GitHubPublishConfig;
  hasUnsavedDraft: boolean;
  isPublishing: boolean;
  onUpdateData: (updater: (prev: SiteData) => SiteData) => void;
  onSaveLocally: () => Promise<void>;
  onPublishToGitHub: (overrideConfig?: GitHubPublishConfig) => Promise<void>;
  onSaveGitHubConfig: (cfg: GitHubPublishConfig) => void;
  onUploadFile: (file: File) => Promise<string | null>;
  onDiscardDraft: () => void;
  onNotify: (msg: string) => void;
}

const STUDIO_TABS: { id: StudioTab; label: string; icon: typeof Flame }[] = [
  { id: 'updates', label: 'Campus Updates', icon: Flame },
  { id: 'study', label: 'Study Vault', icon: BookOpen },
  { id: 'students', label: 'The Batch', icon: Users },
  { id: 'memories', label: 'Memories & Kudos', icon: Camera },
  { id: 'events', label: 'Events & Poll', icon: Calendar },
  { id: 'settings', label: 'Site & Publish', icon: Settings },
];

const AVATAR_GRADIENTS = [
  'linear-gradient(135deg, #2563EB, #7C3AED)',
  'linear-gradient(135deg, #F97316, #EC4899)',
  'linear-gradient(135deg, #059669, #10B981)',
  'linear-gradient(135deg, #8B5CF6, #06B6D4)',
  'linear-gradient(135deg, #E11D48, #F59E0B)',
];

const MEMORY_GRADIENTS = [
  'linear-gradient(135deg, #1E293B 0%, #2563EB 55%, #38BDF8 100%)',
  'linear-gradient(135deg, #7C2D12 0%, #EA580C 55%, #FACC15 100%)',
  'linear-gradient(135deg, #064E3B 0%, #10B981 60%, #A3E635 100%)',
  'linear-gradient(135deg, #4C1D95 0%, #9333EA 55%, #EC4899 100%)',
];

export function StudioSection({
  data,
  isLocalDev,
  githubConfig,
  hasUnsavedDraft,
  isPublishing,
  onUpdateData,
  onSaveLocally,
  onPublishToGitHub,
  onSaveGitHubConfig,
  onUploadFile,
  onDiscardDraft,
  onNotify,
}: StudioSectionProps) {
  const [tab, setTab] = useState<StudioTab>('updates');
  const [unlocked, setUnlocked] = useState(!data.config.studioPasscode);
  const [pinAttempt, setPinAttempt] = useState('');

  // Campus Update Form
  const [updTitle, setUpdTitle] = useState('');
  const [updSummary, setUpdSummary] = useState('');
  const [updBody, setUpdBody] = useState('');
  const [updCat, setUpdCat] = useState<UpdateCategory>('Campus News');
  const [updAuthor, setUpdAuthor] = useState('Class Rep');
  const [updPinned, setUpdPinned] = useState(false);
  const [updLinkUrl, setUpdLinkUrl] = useState('');
  const [updLinkLabel, setUpdLinkLabel] = useState('');

  // Study Vault Form
  const [stdTitle, setStdTitle] = useState('');
  const [stdSubject, setStdSubject] = useState('');
  const [stdSemester, setStdSemester] = useState('Sem 4');
  const [stdType, setStdType] = useState<StudyType>('Notes');
  const [stdFormat, setStdFormat] = useState<StudyFormat>('PDF');
  const [stdUrl, setStdUrl] = useState('');
  const [stdDesc, setStdDesc] = useState('');
  const [stdAuthor, setStdAuthor] = useState('Class Rep');
  const [uploadingStudy, setUploadingStudy] = useState(false);

  // Student Profile Form
  const [stuName, setStuName] = useState('');
  const [stuHandle, setStuHandle] = useState('');
  const [stuRole, setStuRole] = useState<StudentRoleTag>('Developer');
  const [stuYearBranch, setStuYearBranch] = useState('2nd Year • CSE');
  const [stuBio, setStuBio] = useState('');
  const [stuSkills, setStuSkills] = useState('');
  const [stuProject, setStuProject] = useState('');
  const [stuInto, setStuInto] = useState('');
  const [stuGithub, setStuGithub] = useState('');
  const [stuInstagram, setStuInstagram] = useState('');
  const [stuLinkedin, setStuLinkedin] = useState('');
  const [stuFeatured, setStuFeatured] = useState(false);

  // Memory & Shoutout Forms
  const [memTitle, setMemTitle] = useState('');
  const [memCaption, setMemCaption] = useState('');
  const [memTag, setMemTag] = useState('Campus Life');
  const [memDate, setMemDate] = useState('Dec 2026');
  const [memImageUrl, setMemImageUrl] = useState('');
  const [uploadingMem, setUploadingMem] = useState(false);

  const [shoFrom, setShoFrom] = useState('');
  const [shoTo, setShoTo] = useState('');
  const [shoMsg, setShoMsg] = useState('');
  const [shoVibe, setShoVibe] = useState<ShoutoutVibe>('Kudos');

  // Event & Poll Forms
  const [evtTitle, setEvtTitle] = useState('');
  const [evtDate, setEvtDate] = useState('2026-12-28T15:00');
  const [evtLoc, setEvtLoc] = useState('');
  const [evtCat, setEvtCat] = useState<EventCategory>('Deadline');
  const [evtDesc, setEvtDesc] = useState('');
  const [evtRsvp, setEvtRsvp] = useState('');

  const [pollQuestion, setPollQuestion] = useState(data.poll.question);
  const [pollOptsText, setPollOptsText] = useState(
    data.poll.options.map((o) => o.label).join('\n'),
  );

  // Local GitHub config form state
  const [ghDraft, setGhDraft] = useState<GitHubPublishConfig>(githubConfig);

  if (data.config.studioPasscode && !unlocked) {
    return (
      <section className="section">
        <div className="container" style={{ maxWidth: 440 }}>
          <form
            className="studio-panel"
            onSubmit={(e) => {
              e.preventDefault();
              if (pinAttempt === data.config.studioPasscode) {
                setUnlocked(true);
              } else {
                onNotify('Incorrect Studio passcode.');
              }
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <Lock size={20} />
              <h2 style={{ fontSize: '1.35rem' }}>Unlock Campus Studio</h2>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: 0 }}>
              Enter your Studio passcode to add daily campus updates, study notes, and classmate spotlights.
            </p>
            <div className="field" style={{ marginBottom: 14 }}>
              <label htmlFor="studio-pin">Passcode</label>
              <input
                id="studio-pin"
                className="input"
                type="password"
                value={pinAttempt}
                onChange={(e) => setPinAttempt(e.target.value)}
                placeholder="Enter passcode..."
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              Unlock Studio
            </button>
          </form>
        </div>
      </section>
    );
  }

  function handleExportJson() {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'site-data.json';
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Downloaded site-data.json backup.');
  }

  async function handleImportJson(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as SiteData;
      if (!parsed.config || !Array.isArray(parsed.updates)) {
        throw new Error('Invalid site-data.json format');
      }
      onUpdateData(() => parsed);
      onNotify('Imported site-data.json into Studio!');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to import JSON');
    }
    e.target.value = '';
  }

  async function handleStudyFilePick(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingStudy(true);
    try {
      const uploadedUrl = await onUploadFile(file);
      if (uploadedUrl) {
        setStdUrl(uploadedUrl);
        if (!stdTitle) {
          setStdTitle(file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '));
        }
        const ext = file.name.split('.').pop()?.toUpperCase();
        if (ext === 'PDF') setStdFormat('PDF');
        else if (ext === 'PPT' || ext === 'PPTX') setStdFormat('SLIDES');
        else if (ext === 'ZIP' || ext === 'RAR') setStdFormat('ZIP');
        else if (ext === 'DOC' || ext === 'DOCX') setStdFormat('DOC');
        onNotify(`Uploaded ${file.name}! Click "Add to Study Vault" to save it.`);
      }
    } finally {
      setUploadingStudy(false);
      e.target.value = '';
    }
  }

  async function handleMemoryFilePick(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingMem(true);
    try {
      const uploadedUrl = await onUploadFile(file);
      if (uploadedUrl) {
        setMemImageUrl(uploadedUrl);
        onNotify(`Photo ${file.name} uploaded! Click "Add Memory" to publish.`);
      }
    } finally {
      setUploadingMem(false);
      e.target.value = '';
    }
  }

  function addUpdate(e: FormEvent) {
    e.preventDefault();
    if (!updTitle.trim() || !updSummary.trim()) return;
    const item: CampusUpdate = {
      id: makeId('upd'),
      title: updTitle.trim(),
      summary: updSummary.trim(),
      body: updBody.trim() || updSummary.trim(),
      category: updCat,
      author: updAuthor.trim() || 'Class Rep',
      createdAt: new Date().toISOString(),
      pinned: updPinned,
      linkUrl: updLinkUrl.trim() || undefined,
      linkLabel: updLinkLabel.trim() || undefined,
    };
    onUpdateData((prev) => ({
      ...prev,
      updates: [item, ...prev.updates],
    }));
    setUpdTitle('');
    setUpdSummary('');
    setUpdBody('');
    setUpdPinned(false);
    setUpdLinkUrl('');
    setUpdLinkLabel('');
    onNotify('Added campus update! Save/Publish so classmates see it.');
  }

  function addStudyResource(e: FormEvent) {
    e.preventDefault();
    if (!stdTitle.trim() || !stdSubject.trim() || !stdUrl.trim()) return;
    const item: StudyResource = {
      id: makeId('std'),
      title: stdTitle.trim(),
      subject: stdSubject.trim(),
      semester: stdSemester.trim() || 'Sem 4',
      type: stdType,
      format: stdFormat,
      url: stdUrl.trim(),
      description: stdDesc.trim() || 'Shared for the batch.',
      uploadedBy: stdAuthor.trim() || 'Class Rep',
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    onUpdateData((prev) => ({
      ...prev,
      studyResources: [item, ...prev.studyResources],
    }));
    setStdTitle('');
    setStdSubject('');
    setStdUrl('');
    setStdDesc('');
    onNotify('Added to Study Vault!');
  }

  function addStudent(e: FormEvent) {
    e.preventDefault();
    if (!stuName.trim()) return;
    const profile: StudentProfile = {
      id: makeId('stu'),
      name: stuName.trim(),
      handle: stuHandle.trim() || `@${stuName.trim().toLowerCase().replace(/\s+/g, '.')}`,
      roleTag: stuRole,
      yearBranch: stuYearBranch.trim() || '2nd Year',
      bio: stuBio.trim() || 'Building cool stuff on campus.',
      skills: stuSkills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      featuredProject: stuProject.trim(),
      currentlyInto: stuInto.trim(),
      avatarColor: AVATAR_GRADIENTS[data.students.length % AVATAR_GRADIENTS.length],
      featured: stuFeatured,
      links: {
        github: stuGithub.trim() || undefined,
        instagram: stuInstagram.trim() || undefined,
        linkedin: stuLinkedin.trim() || undefined,
      },
    };
    onUpdateData((prev) => ({
      ...prev,
      students: [profile, ...prev.students],
    }));
    setStuName('');
    setStuHandle('');
    setStuBio('');
    setStuSkills('');
    setStuProject('');
    setStuInto('');
    setStuGithub('');
    setStuInstagram('');
    setStuLinkedin('');
    setStuFeatured(false);
    onNotify('Added classmate profile!');
  }

  function addMemory(e: FormEvent) {
    e.preventDefault();
    if (!memTitle.trim()) return;
    const item: MemoryItem = {
      id: makeId('mem'),
      title: memTitle.trim(),
      caption: memCaption.trim(),
      tag: memTag.trim() || 'Campus',
      date: memDate.trim() || 'Dec 2026',
      imageUrl: memImageUrl.trim(),
      bgGradient: MEMORY_GRADIENTS[data.memories.length % MEMORY_GRADIENTS.length],
    };
    onUpdateData((prev) => ({
      ...prev,
      memories: [item, ...prev.memories],
    }));
    setMemTitle('');
    setMemCaption('');
    setMemImageUrl('');
    onNotify('Added campus memory!');
  }

  function addShoutout(e: FormEvent) {
    e.preventDefault();
    if (!shoTo.trim() || !shoMsg.trim()) return;
    const item: ShoutoutItem = {
      id: makeId('sho'),
      from: shoFrom.trim() || 'Anonymous Classmate',
      to: shoTo.trim(),
      message: shoMsg.trim(),
      vibe: shoVibe,
      date: 'Today',
    };
    onUpdateData((prev) => ({
      ...prev,
      shoutouts: [item, ...prev.shoutouts],
    }));
    setShoFrom('');
    setShoTo('');
    setShoMsg('');
    onNotify('Added class shoutout!');
  }

  function addEvent(e: FormEvent) {
    e.preventDefault();
    if (!evtTitle.trim() || !evtDate) return;
    const item: CampusEvent = {
      id: makeId('evt'),
      title: evtTitle.trim(),
      dateIso: new Date(evtDate).toISOString(),
      location: evtLoc.trim() || 'Campus',
      category: evtCat,
      description: evtDesc.trim(),
      rsvpUrl: evtRsvp.trim() || undefined,
    };
    onUpdateData((prev) => ({
      ...prev,
      events: [...prev.events, item],
    }));
    setEvtTitle('');
    setEvtLoc('');
    setEvtDesc('');
    setEvtRsvp('');
    onNotify('Added event / deadline!');
  }

  function savePoll(e: FormEvent) {
    e.preventDefault();
    const lines = pollOptsText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (!pollQuestion.trim() || lines.length < 2) {
      onNotify('Poll needs a question and at least 2 options.');
      return;
    }
    onUpdateData((prev) => ({
      ...prev,
      poll: {
        id: makeId('poll'),
        question: pollQuestion.trim(),
        active: true,
        options: lines.map((label, idx) => ({
          id: `opt-${idx + 1}`,
          label,
          votes: 0,
        })),
      },
    }));
    onNotify('Updated live class poll!');
  }

  return (
    <section className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <h2 className="section-title">Campus Studio (No-Code Editor)</h2>
            <p className="section-desc">
              {isLocalDev
                ? 'Local Dev Mode active — saving writes directly into your project files.'
                : 'Hosted Static Mode — preview edits immediately, then Publish Live via GitHub or Export JSON.'}
            </p>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {isLocalDev && (
              <button
                type="button"
                className="btn btn-primary"
                disabled={isPublishing}
                onClick={onSaveLocally}
              >
                <Save size={15} />
                {isPublishing ? 'Saving...' : 'Save to Project Files'}
              </button>
            )}
            <button
              type="button"
              className={`btn ${isLocalDev ? 'btn-soft' : 'btn-primary'}`}
              disabled={isPublishing}
              onClick={() => void onPublishToGitHub()}
            >
              <CloudUpload size={15} />
              {isPublishing ? 'Publishing...' : 'Publish Live to GitHub'}
            </button>
            <button type="button" className="btn" onClick={handleExportJson}>
              <Download size={14} />
              Export JSON
            </button>
            <label className="btn" style={{ cursor: 'pointer' }}>
              <Upload size={14} />
              Import JSON
              <input
                type="file"
                accept="application/json"
                hidden
                onChange={handleImportJson}
              />
            </label>
            {hasUnsavedDraft && (
              <button type="button" className="btn btn-danger btn-sm" onClick={onDiscardDraft}>
                Discard Draft
              </button>
            )}
          </div>
        </div>

        <div className="studio-shell">
          <aside className="studio-sidebar">
            {STUDIO_TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                className={`studio-tab ${tab === id ? 'active' : ''}`}
                onClick={() => setTab(id)}
              >
                <Icon size={16} />
                {label}
              </button>
            ))}
          </aside>

          <div className="studio-panel">
            {tab === 'updates' && (
              <>
                <h3 style={{ fontSize: '1.25rem', marginBottom: 14 }}>Post a Daily Campus Update</h3>
                <form className="form-grid" onSubmit={addUpdate}>
                  <div className="field field-full">
                    <label>Headline *</label>
                    <input
                      className="input"
                      required
                      value={updTitle}
                      onChange={(e) => setUpdTitle(e.target.value)}
                      placeholder="e.g., Operating Systems lecture cancelled at 10 AM"
                    />
                  </div>
                  <div className="field field-full">
                    <label>Short Summary *</label>
                    <input
                      className="input"
                      required
                      value={updSummary}
                      onChange={(e) => setUpdSummary(e.target.value)}
                      placeholder="1–2 sentence preview shown in the feed and pinned banner"
                    />
                  </div>
                  <div className="field field-full">
                    <label>Full Details (optional)</label>
                    <textarea
                      className="textarea"
                      rows={3}
                      value={updBody}
                      onChange={(e) => setUpdBody(e.target.value)}
                      placeholder="Extra details, instructions, room numbers..."
                    />
                  </div>
                  <div className="field">
                    <label>Category</label>
                    <select
                      className="select"
                      value={updCat}
                      onChange={(e) => setUpdCat(e.target.value as UpdateCategory)}
                    >
                      <option>Campus News</option>
                      <option>Academics & Exams</option>
                      <option>Events & Fests</option>
                      <option>Opportunities</option>
                      <option>Class Buzz</option>
                    </select>
                  </div>
                  <div className="field">
                    <label>Posted By</label>
                    <input
                      className="input"
                      value={updAuthor}
                      onChange={(e) => setUpdAuthor(e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label>Optional Action Link</label>
                    <input
                      className="input"
                      value={updLinkUrl}
                      onChange={(e) => setUpdLinkUrl(e.target.value)}
                      placeholder="https://... or #study"
                    />
                  </div>
                  <div className="field">
                    <label>Action Button Label</label>
                    <input
                      className="input"
                      value={updLinkLabel}
                      onChange={(e) => setUpdLinkLabel(e.target.value)}
                      placeholder="e.g., Open Notes"
                    />
                  </div>
                  <div className="field field-full" style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <input
                      id="pin-upd"
                      type="checkbox"
                      checked={updPinned}
                      onChange={(e) => setUpdPinned(e.target.checked)}
                    />
                    <label htmlFor="pin-upd" style={{ margin: 0, color: 'var(--text)' }}>
                      Pin this update to the top of the home page
                    </label>
                  </div>
                  <div className="field-full">
                    <button type="submit" className="btn btn-primary">
                      Publish Update to Feed
                    </button>
                  </div>
                </form>

                <div className="studio-list">
                  {data.updates.map((u) => (
                    <div key={u.id} className="studio-item">
                      <div>
                        <strong>{u.title}</strong>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          {u.category} • {u.author}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          className={`btn btn-sm ${u.pinned ? 'btn-primary' : ''}`}
                          onClick={() =>
                            onUpdateData((prev) => ({
                              ...prev,
                              updates: prev.updates.map((x) =>
                                x.id === u.id ? { ...x, pinned: !x.pinned } : x,
                              ),
                            }))
                          }
                        >
                          <Pin size={12} />
                          {u.pinned ? 'Pinned' : 'Pin'}
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-danger"
                          onClick={() =>
                            onUpdateData((prev) => ({
                              ...prev,
                              updates: prev.updates.filter((x) => x.id !== u.id),
                            }))
                          }
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {tab === 'study' && (
              <>
                <h3 style={{ fontSize: '1.25rem', marginBottom: 14 }}>
                  Upload Notes, PYQs & Study Resources
                </h3>
                <form className="form-grid" onSubmit={addStudyResource}>
                  <div className="field field-full">
                    <label>Upload a File Directly (PDF, DOCX, PPTX, ZIP) — Optional</label>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                      <label className="btn btn-soft" style={{ cursor: 'pointer' }}>
                        <Upload size={14} />
                        {uploadingStudy ? 'Uploading file...' : 'Choose File from Device'}
                        <input type="file" hidden onChange={handleStudyFilePick} />
                      </label>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        Or paste a Google Drive / Notion / YouTube URL below.
                      </span>
                    </div>
                  </div>
                  <div className="field field-full">
                    <label>Resource Title *</label>
                    <input
                      className="input"
                      required
                      value={stdTitle}
                      onChange={(e) => setStdTitle(e.target.value)}
                      placeholder="e.g., Computer Networks Module 3 Solved Numericals"
                    />
                  </div>
                  <div className="field">
                    <label>Subject *</label>
                    <input
                      className="input"
                      required
                      value={stdSubject}
                      onChange={(e) => setStdSubject(e.target.value)}
                      placeholder="e.g., Database Systems"
                    />
                  </div>
                  <div className="field">
                    <label>Semester / Term</label>
                    <input
                      className="input"
                      value={stdSemester}
                      onChange={(e) => setStdSemester(e.target.value)}
                      placeholder="e.g., Sem 4"
                    />
                  </div>
                  <div className="field">
                    <label>Type</label>
                    <select
                      className="select"
                      value={stdType}
                      onChange={(e) => setStdType(e.target.value as StudyType)}
                    >
                      <option>Notes</option>
                      <option>PYQs</option>
                      <option>Assignment</option>
                      <option>Cheat Sheet</option>
                      <option>Video / Link</option>
                    </select>
                  </div>
                  <div className="field">
                    <label>Format</label>
                    <select
                      className="select"
                      value={stdFormat}
                      onChange={(e) => setStdFormat(e.target.value as StudyFormat)}
                    >
                      <option>PDF</option>
                      <option>DOC</option>
                      <option>SLIDES</option>
                      <option>ZIP</option>
                      <option>LINK</option>
                    </select>
                  </div>
                  <div className="field field-full">
                    <label>File Path or External Link *</label>
                    <input
                      className="input"
                      required
                      value={stdUrl}
                      onChange={(e) => setStdUrl(e.target.value)}
                      placeholder="./uploads/... or https://drive.google.com/..."
                    />
                  </div>
                  <div className="field field-full">
                    <label>What’s inside?</label>
                    <textarea
                      className="textarea"
                      rows={2}
                      value={stdDesc}
                      onChange={(e) => setStdDesc(e.target.value)}
                      placeholder="Topics covered, exam tips, page count..."
                    />
                  </div>
                  <div className="field">
                    <label>Uploaded By</label>
                    <input
                      className="input"
                      value={stdAuthor}
                      onChange={(e) => setStdAuthor(e.target.value)}
                    />
                  </div>
                  <div className="field-full">
                    <button type="submit" className="btn btn-primary">
                      Add to Study Vault
                    </button>
                  </div>
                </form>

                <div className="studio-list">
                  {data.studyResources.map((r) => (
                    <div key={r.id} className="studio-item">
                      <div>
                        <strong>{r.title}</strong>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          {r.subject} • {r.type} • {r.format}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-sm btn-danger"
                        onClick={() =>
                          onUpdateData((prev) => ({
                            ...prev,
                            studyResources: prev.studyResources.filter((x) => x.id !== r.id),
                          }))
                        }
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}

            {tab === 'students' && (
              <>
                <h3 style={{ fontSize: '1.25rem', marginBottom: 14 }}>
                  Add a Classmate to The Batch Showcase
                </h3>
                <form className="form-grid" onSubmit={addStudent}>
                  <div className="field">
                    <label>Full Name *</label>
                    <input
                      className="input"
                      required
                      value={stuName}
                      onChange={(e) => setStuName(e.target.value)}
                      placeholder="e.g., Riya Deshmukh"
                    />
                  </div>
                  <div className="field">
                    <label>Handle / Nickname</label>
                    <input
                      className="input"
                      value={stuHandle}
                      onChange={(e) => setStuHandle(e.target.value)}
                      placeholder="@riya.creates"
                    />
                  </div>
                  <div className="field">
                    <label>Vibe / Role Tag</label>
                    <select
                      className="select"
                      value={stuRole}
                      onChange={(e) => setStuRole(e.target.value as StudentRoleTag)}
                    >
                      <option>Developer</option>
                      <option>Designer</option>
                      <option>Builder</option>
                      <option>Creator</option>
                      <option>Music & Art</option>
                      <option>Athlete</option>
                    </select>
                  </div>
                  <div className="field">
                    <label>Year & Branch</label>
                    <input
                      className="input"
                      value={stuYearBranch}
                      onChange={(e) => setStuYearBranch(e.target.value)}
                    />
                  </div>
                  <div className="field field-full">
                    <label>Short Bio</label>
                    <textarea
                      className="textarea"
                      rows={2}
                      value={stuBio}
                      onChange={(e) => setStuBio(e.target.value)}
                      placeholder="What are they known for on campus?"
                    />
                  </div>
                  <div className="field">
                    <label>Skills (comma-separated)</label>
                    <input
                      className="input"
                      value={stuSkills}
                      onChange={(e) => setStuSkills(e.target.value)}
                      placeholder="UI/UX, Python, Photography"
                    />
                  </div>
                  <div className="field">
                    <label>Featured Project or Win</label>
                    <input
                      className="input"
                      value={stuProject}
                      onChange={(e) => setStuProject(e.target.value)}
                      placeholder="e.g., Won Campus Hackathon 2026"
                    />
                  </div>
                  <div className="field">
                    <label>Currently Into (Music / Show / Hobby)</label>
                    <input
                      className="input"
                      value={stuInto}
                      onChange={(e) => setStuInto(e.target.value)}
                      placeholder="e.g., Coldplay & chess"
                    />
                  </div>
                  <div className="field">
                    <label>GitHub URL (optional)</label>
                    <input
                      className="input"
                      value={stuGithub}
                      onChange={(e) => setStuGithub(e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label>Instagram URL (optional)</label>
                    <input
                      className="input"
                      value={stuInstagram}
                      onChange={(e) => setStuInstagram(e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label>LinkedIn URL (optional)</label>
                    <input
                      className="input"
                      value={stuLinkedin}
                      onChange={(e) => setStuLinkedin(e.target.value)}
                    />
                  </div>
                  <div className="field field-full" style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <input
                      id="feat-stu"
                      type="checkbox"
                      checked={stuFeatured}
                      onChange={(e) => setStuFeatured(e.target.checked)}
                    />
                    <label htmlFor="feat-stu" style={{ margin: 0, color: 'var(--text)' }}>
                      Feature as Spotlight student
                    </label>
                  </div>
                  <div className="field-full">
                    <button type="submit" className="btn btn-primary">
                      Add Classmate
                    </button>
                  </div>
                </form>

                <div className="studio-list">
                  {data.students.map((s) => (
                    <div key={s.id} className="studio-item">
                      <div>
                        <strong>{s.name}</strong>{' '}
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                          ({s.roleTag} • {s.yearBranch})
                        </span>
                      </div>
                      <button
                        type="button"
                        className="btn btn-sm btn-danger"
                        onClick={() =>
                          onUpdateData((prev) => ({
                            ...prev,
                            students: prev.students.filter((x) => x.id !== s.id),
                          }))
                        }
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}

            {tab === 'memories' && (
              <>
                <h3 style={{ fontSize: '1.25rem', marginBottom: 14 }}>Add Campus Photo / Memory</h3>
                <form className="form-grid" onSubmit={addMemory}>
                  <div className="field field-full">
                    <label>Upload Photo (optional)</label>
                    <label className="btn btn-soft" style={{ width: 'fit-content', cursor: 'pointer' }}>
                      <Upload size={14} />
                      {uploadingMem ? 'Uploading photo...' : 'Upload Image from Device'}
                      <input type="file" accept="image/*" hidden onChange={handleMemoryFilePick} />
                    </label>
                  </div>
                  <div className="field">
                    <label>Memory Title *</label>
                    <input
                      className="input"
                      required
                      value={memTitle}
                      onChange={(e) => setMemTitle(e.target.value)}
                      placeholder="e.g., Freshers Night Group Photo"
                    />
                  </div>
                  <div className="field">
                    <label>Tag & Date</label>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <input
                        className="input"
                        value={memTag}
                        onChange={(e) => setMemTag(e.target.value)}
                        placeholder="Fest"
                      />
                      <input
                        className="input"
                        value={memDate}
                        onChange={(e) => setMemDate(e.target.value)}
                        placeholder="Dec 2026"
                      />
                    </div>
                  </div>
                  <div className="field field-full">
                    <label>Caption</label>
                    <input
                      className="input"
                      value={memCaption}
                      onChange={(e) => setMemCaption(e.target.value)}
                      placeholder="The story behind this moment..."
                    />
                  </div>
                  <div className="field field-full">
                    <label>Image URL (auto-filled on upload, or paste link)</label>
                    <input
                      className="input"
                      value={memImageUrl}
                      onChange={(e) => setMemImageUrl(e.target.value)}
                      placeholder="https://... or leave blank for gradient card"
                    />
                  </div>
                  <div className="field-full">
                    <button type="submit" className="btn btn-primary">
                      Add Memory
                    </button>
                  </div>
                </form>

                <hr style={{ margin: '24px 0', borderColor: 'var(--border)', borderStyle: 'solid' }} />

                <h3 style={{ fontSize: '1.25rem', marginBottom: 14 }}>Post a Class Shoutout</h3>
                <form className="form-grid" onSubmit={addShoutout}>
                  <div className="field">
                    <label>From</label>
                    <input
                      className="input"
                      value={shoFrom}
                      onChange={(e) => setShoFrom(e.target.value)}
                      placeholder="Section A / Anonymous"
                    />
                  </div>
                  <div className="field">
                    <label>To *</label>
                    <input
                      className="input"
                      required
                      value={shoTo}
                      onChange={(e) => setShoTo(e.target.value)}
                      placeholder="Classmate or team name"
                    />
                  </div>
                  <div className="field">
                    <label>Vibe</label>
                    <select
                      className="select"
                      value={shoVibe}
                      onChange={(e) => setShoVibe(e.target.value as ShoutoutVibe)}
                    >
                      <option>Kudos</option>
                      <option>Study Hero</option>
                      <option>Birthday</option>
                      <option>Inside Joke</option>
                    </select>
                  </div>
                  <div className="field field-full">
                    <label>Message *</label>
                    <input
                      className="input"
                      required
                      value={shoMsg}
                      onChange={(e) => setShoMsg(e.target.value)}
                      placeholder="Write something cool or appreciative..."
                    />
                  </div>
                  <div className="field-full">
                    <button type="submit" className="btn btn-primary">
                      Post Shoutout
                    </button>
                  </div>
                </form>

                <div className="studio-list">
                  {data.memories.map((m) => (
                    <div key={m.id} className="studio-item">
                      <strong>{m.title}</strong>
                      <button
                        type="button"
                        className="btn btn-sm btn-danger"
                        onClick={() =>
                          onUpdateData((prev) => ({
                            ...prev,
                            memories: prev.memories.filter((x) => x.id !== m.id),
                          }))
                        }
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))}
                  {data.shoutouts.map((s) => (
                    <div key={s.id} className="studio-item">
                      <span>
                        <strong>{s.to}</strong>: {s.message}
                      </span>
                      <button
                        type="button"
                        className="btn btn-sm btn-danger"
                        onClick={() =>
                          onUpdateData((prev) => ({
                            ...prev,
                            shoutouts: prev.shoutouts.filter((x) => x.id !== s.id),
                          }))
                        }
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}

            {tab === 'events' && (
              <>
                <h3 style={{ fontSize: '1.25rem', marginBottom: 14 }}>
                  Add Campus Event or Deadline
                </h3>
                <form className="form-grid" onSubmit={addEvent}>
                  <div className="field">
                    <label>Event / Deadline Title *</label>
                    <input
                      className="input"
                      required
                      value={evtTitle}
                      onChange={(e) => setEvtTitle(e.target.value)}
                      placeholder="e.g., OS End-Sem Exam"
                    />
                  </div>
                  <div className="field">
                    <label>Date & Time *</label>
                    <input
                      className="input"
                      type="datetime-local"
                      required
                      value={evtDate}
                      onChange={(e) => setEvtDate(e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label>Category</label>
                    <select
                      className="select"
                      value={evtCat}
                      onChange={(e) => setEvtCat(e.target.value as EventCategory)}
                    >
                      <option>Exam</option>
                      <option>Deadline</option>
                      <option>Hackathon</option>
                      <option>Fest</option>
                      <option>Hangout</option>
                    </select>
                  </div>
                  <div className="field">
                    <label>Location</label>
                    <input
                      className="input"
                      value={evtLoc}
                      onChange={(e) => setEvtLoc(e.target.value)}
                      placeholder="Main Auditorium / Portal"
                    />
                  </div>
                  <div className="field field-full">
                    <label>Details</label>
                    <input
                      className="input"
                      value={evtDesc}
                      onChange={(e) => setEvtDesc(e.target.value)}
                      placeholder="Syllabus, rules, or team size..."
                    />
                  </div>
                  <div className="field field-full">
                    <label>Registration / RSVP Link (optional)</label>
                    <input
                      className="input"
                      value={evtRsvp}
                      onChange={(e) => setEvtRsvp(e.target.value)}
                      placeholder="https://..."
                    />
                  </div>
                  <div className="field-full">
                    <button type="submit" className="btn btn-primary">
                      Add Event
                    </button>
                  </div>
                </form>

                <div className="studio-list">
                  {data.events.map((ev) => (
                    <div key={ev.id} className="studio-item">
                      <div>
                        <strong>{ev.title}</strong>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          {ev.category} • {ev.location}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-sm btn-danger"
                        onClick={() =>
                          onUpdateData((prev) => ({
                            ...prev,
                            events: prev.events.filter((x) => x.id !== ev.id),
                          }))
                        }
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))}
                </div>

                <hr style={{ margin: '24px 0', borderColor: 'var(--border)', borderStyle: 'solid' }} />

                <h3 style={{ fontSize: '1.25rem', marginBottom: 14 }}>Edit Live Class Poll</h3>
                <form className="form-grid" onSubmit={savePoll}>
                  <div className="field field-full">
                    <label>Poll Question</label>
                    <input
                      className="input"
                      value={pollQuestion}
                      onChange={(e) => setPollQuestion(e.target.value)}
                    />
                  </div>
                  <div className="field field-full">
                    <label>Options (one per line)</label>
                    <textarea
                      className="textarea"
                      rows={4}
                      value={pollOptsText}
                      onChange={(e) => setPollOptsText(e.target.value)}
                    />
                  </div>
                  <div className="field-full">
                    <button type="submit" className="btn btn-primary">
                      Update Class Poll
                    </button>
                  </div>
                </form>
              </>
            )}

            {tab === 'settings' && (
              <>
                <h3 style={{ fontSize: '1.25rem', marginBottom: 14 }}>
                  Customize Your Campus Website
                </h3>
                <div className="form-grid">
                  <div className="field">
                    <label>Website Name</label>
                    <input
                      className="input"
                      value={data.config.siteName}
                      onChange={(e) =>
                        onUpdateData((prev) => ({
                          ...prev,
                          config: { ...prev.config, siteName: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div className="field">
                    <label>Batch / Subtitle Tag</label>
                    <input
                      className="input"
                      value={data.config.batchLabel}
                      onChange={(e) =>
                        onUpdateData((prev) => ({
                          ...prev,
                          config: { ...prev.config, batchLabel: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div className="field">
                    <label>College Name</label>
                    <input
                      className="input"
                      value={data.config.collegeName}
                      onChange={(e) =>
                        onUpdateData((prev) => ({
                          ...prev,
                          config: { ...prev.config, collegeName: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div className="field">
                    <label>Today’s Campus Mood</label>
                    <input
                      className="input"
                      value={data.config.statusMood}
                      onChange={(e) =>
                        onUpdateData((prev) => ({
                          ...prev,
                          config: { ...prev.config, statusMood: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div className="field field-full">
                    <label>Hero Headline</label>
                    <input
                      className="input"
                      value={data.config.heroTitle}
                      onChange={(e) =>
                        onUpdateData((prev) => ({
                          ...prev,
                          config: { ...prev.config, heroTitle: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div className="field field-full">
                    <label>Hero Description</label>
                    <textarea
                      className="textarea"
                      rows={2}
                      value={data.config.heroSubtitle}
                      onChange={(e) =>
                        onUpdateData((prev) => ({
                          ...prev,
                          config: { ...prev.config, heroSubtitle: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div className="field">
                    <label>Accent Theme</label>
                    <select
                      className="select"
                      value={data.config.accentTheme}
                      onChange={(e) =>
                        onUpdateData((prev) => ({
                          ...prev,
                          config: {
                            ...prev.config,
                            accentTheme: e.target.value as AccentTheme,
                          },
                        }))
                      }
                    >
                      <option value="cobalt">Electric Cobalt</option>
                      <option value="emerald">Campus Emerald</option>
                      <option value="coral">Sunset Coral</option>
                      <option value="violet">Midnight Violet</option>
                    </select>
                  </div>
                  <div className="field">
                    <label>Studio Passcode (leave blank for unlocked)</label>
                    <input
                      className="input"
                      type="text"
                      value={data.config.studioPasscode}
                      onChange={(e) =>
                        onUpdateData((prev) => ({
                          ...prev,
                          config: { ...prev.config, studioPasscode: e.target.value },
                        }))
                      }
                      placeholder="Optional PIN e.g. 2027"
                    />
                  </div>
                  <div className="field">
                    <label>Class Group Invite Link (WhatsApp / Discord)</label>
                    <input
                      className="input"
                      value={data.config.communityLink}
                      onChange={(e) =>
                        onUpdateData((prev) => ({
                          ...prev,
                          config: { ...prev.config, communityLink: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div className="field">
                    <label>Invite Button Label</label>
                    <input
                      className="input"
                      value={data.config.communityLabel}
                      onChange={(e) =>
                        onUpdateData((prev) => ({
                          ...prev,
                          config: { ...prev.config, communityLabel: e.target.value },
                        }))
                      }
                    />
                  </div>
                </div>

                <hr style={{ margin: '26px 0', borderColor: 'var(--border)', borderStyle: 'solid' }} />

                <h3 style={{ fontSize: '1.25rem', marginBottom: 8 }}>
                  One-Click Live Publishing via GitHub (Free Static Hosting)
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginTop: 0 }}>
                  Once your site is on GitHub + Vercel / Netlify / GitHub Pages, paste a GitHub
                  Fine-Grained Personal Access Token (with <code>Contents: Read & Write</code> on this repo)
                  below. It stays only in your own browser so clicking{' '}
                  <strong>Publish Live to GitHub</strong> updates the live site for all classmates.
                </p>

                <div className="form-grid">
                  <div className="field">
                    <label>GitHub Username / Owner</label>
                    <input
                      className="input"
                      value={ghDraft.owner}
                      onChange={(e) => setGhDraft({ ...ghDraft, owner: e.target.value })}
                      placeholder="your-github-username"
                    />
                  </div>
                  <div className="field">
                    <label>Repository Name</label>
                    <input
                      className="input"
                      value={ghDraft.repo}
                      onChange={(e) => setGhDraft({ ...ghDraft, repo: e.target.value })}
                      placeholder="my-website"
                    />
                  </div>
                  <div className="field">
                    <label>Branch</label>
                    <input
                      className="input"
                      value={ghDraft.branch}
                      onChange={(e) => setGhDraft({ ...ghDraft, branch: e.target.value })}
                      placeholder="main"
                    />
                  </div>
                  <div className="field">
                    <label>Fine-Grained GitHub Token</label>
                    <input
                      className="input"
                      type="password"
                      value={ghDraft.token}
                      onChange={(e) => setGhDraft({ ...ghDraft, token: e.target.value })}
                      placeholder="github_pat_..."
                    />
                  </div>
                  <div className="field-full" style={{ display: 'flex', gap: 10 }}>
                    <button
                      type="button"
                      className="btn btn-soft"
                      onClick={() => {
                        onSaveGitHubConfig(ghDraft);
                        onNotify('Saved GitHub publish settings in this browser.');
                      }}
                    >
                      Save Publish Settings
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={isPublishing}
                      onClick={() => {
                        onSaveGitHubConfig(ghDraft);
                        void onPublishToGitHub(ghDraft);
                      }}
                    >
                      <CloudUpload size={15} />
                      Test & Publish Live
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export { fileToBase64 };
