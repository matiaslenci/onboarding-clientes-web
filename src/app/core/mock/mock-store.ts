import { Injectable, signal } from '@angular/core';
import {
  AccessItem,
  Activity,
  ActivityStatus,
  Company,
  Deliverable,
  DocumentPage,
  Notification,
  Phase,
  User,
  WelcomeContent,
} from '../models/domain.model';
import {
  SEED_ACCESS_ITEMS,
  SEED_COMPANIES,
  SEED_DELIVERABLES,
  SEED_DOCUMENTS,
  SEED_NOTIFICATIONS,
  SEED_PHASES,
  SEED_USERS,
  SEED_WELCOME,
} from './seed-data';

const uid = () => Math.random().toString(36).slice(2, 10);

@Injectable({ providedIn: 'root' })
export class MockStore {
  readonly users = signal<User[]>(SEED_USERS);
  readonly companies = signal<Company[]>(SEED_COMPANIES);
  readonly phases = signal<Phase[]>(SEED_PHASES);
  readonly accessItems = signal<AccessItem[]>(SEED_ACCESS_ITEMS);
  readonly documents = signal<DocumentPage[]>(SEED_DOCUMENTS);
  readonly deliverables = signal<Deliverable[]>(SEED_DELIVERABLES);
  readonly welcome = signal<WelcomeContent[]>(SEED_WELCOME);
  readonly notifications = signal<Notification[]>(SEED_NOTIFICATIONS);

  // ---------- Companies ----------
  getCompany(id: string): Company | undefined {
    return this.companies().find((c) => c.id === id);
  }

  createCompany(partial: Partial<Company>): Company {
    const company: Company = {
      id: 'c-' + uid(),
      name: partial.name ?? 'Nueva empresa',
      industry: partial.industry ?? 'Sin definir',
      status: 'onboarding',
      progressPct: 0,
      scope: partial.scope ?? [],
      createdAt: new Date().toISOString(),
    };
    this.companies.update((list) => [...list, company]);
    return company;
  }

  updateCompany(id: string, patch: Partial<Company>): void {
    this.companies.update((list) =>
      list.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    );
  }

  archiveCompany(id: string): void {
    this.updateCompany(id, { status: 'archived' });
  }

  // ---------- Phases & Activities ----------
  getPhasesFor(companyId: string): Phase[] {
    return this.phases().filter((p) => p.companyId === companyId).sort((a, b) => a.order - b.order);
  }

  addPhase(companyId: string, title: string): Phase {
    const existing = this.getPhasesFor(companyId);
    const phase: Phase = {
      id: 'p-' + uid(),
      companyId,
      title,
      order: existing.length + 1,
      activities: [],
    };
    this.phases.update((list) => [...list, phase]);
    return phase;
  }

  addActivity(phaseId: string, title: string, week?: number): Activity | undefined {
    const phase = this.phases().find((p) => p.id === phaseId);
    if (!phase) return;
    const activity: Activity = {
      id: 'a-' + uid(),
      phaseId,
      title,
      status: 'pending',
      week,
      order: phase.activities.length + 1,
    };
    this.phases.update((list) =>
      list.map((p) => (p.id === phaseId ? { ...p, activities: [...p.activities, activity] } : p)),
    );
    return activity;
  }

  updateActivityStatus(activityId: string, status: ActivityStatus, blockedReason?: string): void {
    this.phases.update((list) =>
      list.map((phase) => ({
        ...phase,
        activities: phase.activities.map((a) =>
          a.id === activityId
            ? { ...a, status, blockedReason: status === 'blocked_by_client' ? blockedReason : undefined }
            : a,
        ),
      })),
    );
    this.recomputeProgress();
  }

  recomputeProgress(): void {
    const phases = this.phases();
    const companies = this.companies();
    this.companies.set(
      companies.map((c) => {
        const cp = phases.filter((p) => p.companyId === c.id);
        const acts = cp.flatMap((p) => p.activities);
        const total = acts.length || 1;
        const completed = acts.filter((a) => a.status === 'completed').length;
        const currentPhase =
          cp.find((p) => p.activities.some((a) => a.status === 'in_progress' || a.status === 'blocked_by_client'))
          ?? cp.find((p) => p.activities.some((a) => a.status !== 'completed'))
          ?? cp[cp.length - 1];
        return {
          ...c,
          progressPct: Math.round((completed / total) * 100),
          currentPhaseId: currentPhase?.id,
        };
      }),
    );
  }

  // ---------- Access ----------
  getAccessItemsFor(companyId: string): AccessItem[] {
    return this.accessItems().filter((a) => a.companyId === companyId);
  }

  toggleAccessItem(id: string, userId: string, note?: string): void {
    this.accessItems.update((list) =>
      list.map((a) =>
        a.id === id
          ? {
              ...a,
              completed: !a.completed,
              completedBy: !a.completed ? userId : undefined,
              completedAt: !a.completed ? new Date().toISOString() : undefined,
              note: note ?? a.note,
            }
          : a,
      ),
    );
  }

  createAccessItem(companyId: string, title: string, instructions: string): AccessItem {
    const item: AccessItem = {
      id: 'ac-' + uid(),
      companyId,
      title,
      instructions,
      completed: false,
    };
    this.accessItems.update((list) => [...list, item]);
    return item;
  }

  // ---------- Documents ----------
  getDocumentsFor(companyId: string): DocumentPage[] {
    return this.documents().filter((d) => d.companyId === companyId);
  }

  getDocument(id: string): DocumentPage | undefined {
    return this.documents().find((d) => d.id === id);
  }

  upsertDocument(doc: DocumentPage): DocumentPage {
    const exists = this.documents().some((d) => d.id === doc.id);
    if (exists) {
      this.documents.update((list) => list.map((d) => (d.id === doc.id ? { ...doc, updatedAt: new Date().toISOString() } : d)));
    } else {
      this.documents.update((list) => [...list, { ...doc, updatedAt: new Date().toISOString() }]);
    }
    return doc;
  }

  createDocument(companyId: string): DocumentPage {
    const doc: DocumentPage = {
      id: 'd-' + uid(),
      companyId,
      category: 'General',
      title: 'Nuevo documento',
      contentJson: { type: 'doc', content: [{ type: 'paragraph' }] },
      status: 'draft',
      updatedAt: new Date().toISOString(),
    };
    this.documents.update((list) => [...list, doc]);
    return doc;
  }

  toggleDocumentCompletion(docId: string, userId: string): void {
    this.documents.update((list) =>
      list.map((d) => {
        if (d.id !== docId) return d;
        const done = new Set(d.completedBy ?? []);
        if (done.has(userId)) done.delete(userId);
        else done.add(userId);
        return { ...d, completedBy: [...done] };
      }),
    );
  }

  // ---------- Deliverables ----------
  getDeliverablesFor(companyId: string): Deliverable[] {
    return this.deliverables().filter((d) => d.companyId === companyId);
  }

  addDeliverable(d: Omit<Deliverable, 'id' | 'uploadedAt' | 'downloads'>): Deliverable {
    const item: Deliverable = {
      ...d,
      id: 'de-' + uid(),
      uploadedAt: new Date().toISOString(),
      downloads: 0,
    };
    this.deliverables.update((list) => [...list, item]);
    return item;
  }

  // ---------- Welcome ----------
  getWelcome(companyId: string): WelcomeContent | undefined {
    return this.welcome().find((w) => w.companyId === companyId);
  }

  saveWelcome(w: WelcomeContent): void {
    const exists = this.welcome().some((x) => x.companyId === w.companyId);
    if (exists) {
      this.welcome.update((list) => list.map((x) => (x.companyId === w.companyId ? w : x)));
    } else {
      this.welcome.update((list) => [...list, w]);
    }
  }

  // ---------- Users ----------
  getUsersFor(companyId: string): User[] {
    return this.users().filter((u) => u.companyId === companyId);
  }

  inviteUser(companyId: string, email: string, role: 'admin' | 'employee'): User {
    const user: User = {
      id: 'u-' + uid(),
      name: email.split('@')[0],
      email,
      role,
      companyId,
    };
    this.users.update((list) => [...list, user]);
    return user;
  }

  // ---------- Notifications ----------
  getNotificationsFor(companyId: string): Notification[] {
    return this.notifications().filter((n) => n.companyId === companyId);
  }

  markNotificationRead(id: string): void {
    this.notifications.update((list) => list.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }
}
