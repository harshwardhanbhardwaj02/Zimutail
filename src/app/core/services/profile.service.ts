import { Injectable, inject, effect } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject } from 'rxjs';
import { AuthService } from './auth.service';
import { AppConfigService } from './app-config.service';

export interface BodyMeasurement {
  region: string;
  value: number; // Stored in cm
}

export interface Profile {
  id: string; // Used 'name' as ID based on backend
  firstName: string;
  lastName: string;
  gender: 'Male' | 'Female';
  relationship: string;
  email?: string;
  avatar: string;
  initials: string;
  color: string;
  measurements: BodyMeasurement[];
  hasAIScan?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ProfileService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private config = inject(AppConfigService);

  private _members: Profile[] = [];

  private membersSubject = new BehaviorSubject<Profile[]>(this._members);
  members$ = this.membersSubject.asObservable();

  private selectedMemberSubject = new BehaviorSubject<Profile | null>(null);
  selectedMember$ = this.selectedMemberSubject.asObservable();

  private lastFetchedUserId: string | null = null;

  private getSavedOrder(userId: string): string[] {
    try {
      const saved = localStorage.getItem(`profile_order_${userId}`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  }

  private saveOrder(userId: string, members: Profile[]) {
    try {
      const order = members.map(m => m.id);
      localStorage.setItem(`profile_order_${userId}`, JSON.stringify(order));
    } catch (e) {
      console.warn('Could not save profile order', e);
    }
  }

  constructor() {
    effect(() => {
      const user = this.authService.currentUser();
      const token = this.authService.getToken();
      if (user && user.id && token) {
        if (this.lastFetchedUserId !== user.id) {
          this.lastFetchedUserId = user.id;
          this.fetchProfiles(user.id);
        }
      } else {
        this.lastFetchedUserId = null;
        this._members = [];
        this.membersSubject.next([]);
        this.selectedMemberSubject.next(null);
      }
    });
  }

  fetchProfiles(userId: string) {
    this.http.get<any[]>(`${this.config.apiBaseUrl}/shopperprofile/profile/${userId}`).subscribe({
      next: (data) => {
        const user = this.authService.currentUser();
        const primaryName = user ? `${user.firstName || 'User'} ${user.lastName || ''}`.trim() : 'User';
        const storedPrimary = localStorage.getItem('primary_profile_name');
        
        if (data && data.length > 0) {
          // Identify primary profile:
          // 1. dto.primary === true (explicit from backend)
          // 2. Or storedPrimary
          // 3. Or matching primaryName
          // 4. Or index 0 (since backend sorts ascending by createdAt)
          let primaryIndex = data.findIndex(dto => dto.primary === true);
          if (primaryIndex === -1 && storedPrimary) {
            primaryIndex = data.findIndex(dto => dto.name === storedPrimary);
          }
          if (primaryIndex === -1) {
            primaryIndex = data.findIndex(dto => dto.name === primaryName);
          }
          if (primaryIndex === -1) {
            primaryIndex = 0;
          }

          const primaryDto = data[primaryIndex];
          const primary = this.mapDtoToProfile(primaryDto, true);

          // If the primary profile was updated in backend, synchronize session user state so Navbar/greeting matches
          if (user && (user.firstName !== primary.firstName || user.lastName !== primary.lastName)) {
            const updatedUser = { ...user, firstName: primary.firstName, lastName: primary.lastName };
            this.authService.currentUser.set(updatedUser);
            localStorage.setItem('current_user', JSON.stringify(updatedUser));
          }

          // Other profiles in their exact backend creation order
          const others = data
            .filter((_, idx) => idx !== primaryIndex)
            .map(dto => this.mapDtoToProfile(dto, false));

          // Primary profile is ALWAYS index 0; others stay in their permanent positions
          this._members = [primary, ...others];
          localStorage.setItem('primary_profile_name', primary.id);
          this.saveOrder(userId, this._members);
        } else {
          this._members = [];
          if (user) {
            this.createFallbackProfile(true);
          }
        }
        
        this.membersSubject.next([...this._members]);
        if (this._members.length > 0) {
          const selected = this.selectedMember;
          const stillExists = selected ? this._members.find(m => m.id === selected.id) : null;
          if (stillExists) {
            this.selectMember(stillExists.id);
          } else {
            this.selectMember(this._members[0].id);
          }
        }
      },
      error: (err) => {
        if (err?.status === 401) {
          console.warn('Shopper profile request unauthorized (401), using session profile fallback.');
        } else {
          console.error('Failed to fetch shopper profiles', err);
        }
        this._members = [];
        this.createFallbackProfile(false);
        this.membersSubject.next([...this._members]);
        if (this._members.length > 0) {
          const primary = this._members.find(m => m.relationship === 'Self') || this._members[0];
          this.selectMember(primary.id);
        }
      }
    });
  }

  private createFallbackProfile(autoSync: boolean = false) {
    const user = this.authService.currentUser();
    if (user) {
      const firstName = user.firstName || 'User';
      const lastName = user.lastName || '';
      const newName = `${firstName} ${lastName}`.trim();
      const initials = ((firstName[0] || 'U') + (lastName[0] || '')).toUpperCase();
      
      const primaryProfile: Profile = {
        id: newName,
        firstName,
        lastName,
        gender: 'Male',
        relationship: 'Self',
        avatar: '',
        initials,
        color: 'bg-blue',
        measurements: [
          { region: 'Chest', value: 0 },
          { region: 'Waist', value: 0 },
          { region: 'Hips', value: 0 },
          { region: 'Neck', value: 0 },
          { region: 'Length', value: 0 }
        ]
      };
      
      this._members.unshift(primaryProfile);
      if (user.id) {
        this.saveOrder(user.id, this._members);
        localStorage.setItem('primary_profile_name', primaryProfile.id);
      }

      if (autoSync && user.id) {
        const payload = {
          name: newName,
          userId: user.id,
          gender: 'MALE',
          primary: true,
          measurements: {
            measurementUnit: 'CM',
            bodyRegions: [
              { name: "Length", value: 0 },
              { name: "Waist", value: 0 },
              { name: "Hips", value: 0 },
              { name: "Chest", value: 0 },
              { name: "Bust", value: 0 },
              { name: "Neck", value: 0 }
            ]
          }
        };
        this.http.post(`${this.config.apiBaseUrl}/shopperprofile/profile`, payload).subscribe({
          next: () => console.log('Auto-registered primary profile to backend'),
          error: (err) => console.error('Failed to auto-register primary profile', err)
        });
      }
    }
  }

  private mapDtoToProfile(dto: any, isPrimary: boolean): Profile {
    const parts = (dto.name || '').trim().split(/\s+/);
    const firstName = parts[0] || '';
    const lastName = parts.slice(1).join(' ') || '';
    const initials = ((firstName[0] || '') + (lastName[0] || '')).toUpperCase() || 'M';
    
    let parsedMeasurements: BodyMeasurement[] = [];
    if (dto.measurements && Array.isArray(dto.measurements.bodyRegions)) {
      const isInch = dto.measurements.measurementUnit === 'IN';
      parsedMeasurements = dto.measurements.bodyRegions.map((m: any) => {
        let val = m.value || 0;
        if (isInch) val = parseFloat((val * 2.54).toFixed(1));
        return { region: m.name, value: val };
      });
    }

    if (parsedMeasurements.length === 0) {
      const isFemale = dto.gender === 'FEMALE';
      parsedMeasurements = [
        { region: isFemale ? 'Bust' : 'Chest', value: 0 },
        { region: 'Waist', value: 0 },
        { region: 'Hips', value: 0 },
        { region: 'Neck', value: 0 },
        { region: 'Length', value: 0 }
      ];
    }

    const isPrimaryProfile = isPrimary || dto.primary === true;

    return {
      id: dto.name,
      firstName,
      lastName,
      gender: dto.gender === 'FEMALE' ? 'Female' : 'Male',
      relationship: isPrimaryProfile ? 'Self' : 'Family Member',
      avatar: '',
      initials,
      color: isPrimaryProfile ? 'bg-blue' : 'bg-gray',
      measurements: parsedMeasurements
    };
  }

  get members() {
    return this.membersSubject.value;
  }

  get primaryMember(): Profile | undefined {
    return this._members.find(m => m.relationship === 'Self') || this._members[0];
  }

  get selectedMember() {
    return this.selectedMemberSubject.value;
  }

  selectMember(id: string) {
    const member = this._members.find(m => m.id === id);
    if (member) {
      this.selectedMemberSubject.next(member);
    }
  }

  addMember(name: string, gender: 'Male' | 'Female') {
    const user = this.authService.currentUser();
    if (!user || !user.id) return;
    
    const newName = name.trim();
    const parts = newName.split(/\s+/);
    const firstName = parts[0] || '';
    const lastName = parts.slice(1).join(' ') || '';
    const initials = ((firstName[0] || '') + (lastName[0] || '')).toUpperCase() || 'M';
    
    // Optimistic UI update
    const newProfile: Profile = {
      id: newName,
      firstName,
      lastName,
      gender,
      relationship: 'Family Member',
      avatar: '',
      initials,
      color: 'bg-gray',
      measurements: [
        { region: gender === 'Female' ? 'Bust' : 'Chest', value: 0 },
        { region: 'Waist', value: 0 },
        { region: 'Hips', value: 0 },
        { region: 'Neck', value: 0 },
        { region: 'Length', value: 0 }
      ]
    };
    
    this._members.push(newProfile);
    this.saveOrder(user.id, this._members);
    this.membersSubject.next([...this._members]);
    this.selectMember(newProfile.id);

    // Sync with backend (Must pass primary: false for member profiles)
    const payload = {
      name: newName,
      userId: user.id,
      gender: gender === 'Female' ? 'FEMALE' : 'MALE',
      primary: false,
      measurements: {
        measurementUnit: 'CM',
        bodyRegions: [
          { name: "Length", value: 0 },
          { name: "Waist", value: 0 },
          { name: "Hips", value: 0 },
          { name: "Chest", value: 0 },
          { name: "Bust", value: 0 },
          { name: "Neck", value: 0 }
        ]
      }
    };

    this.http.post(`${this.config.apiBaseUrl}/shopperprofile/profile`, payload).subscribe({
      next: () => console.log('Profile successfully added to backend'),
      error: (err) => {
        console.error('Failed to add profile in backend', err);
        // Rollback optimistic update
        this._members = this._members.filter(m => m.id !== newName);
        this.saveOrder(user.id, this._members);
        this.membersSubject.next([...this._members]);
        if (this.selectedMember?.id === newName) {
          this.selectMember(this._members[0]?.id || '');
        }
      }
    });
  }

  updateMember(id: string, updatedData: Partial<Profile>) {
    const idx = this._members.findIndex(m => m.id === id);
    if (idx !== -1) {
      const oldName = id;
      const first = updatedData.firstName !== undefined ? updatedData.firstName : this._members[idx].firstName;
      const last = updatedData.lastName !== undefined ? updatedData.lastName : this._members[idx].lastName;
      const newName = `${first} ${last}`.trim();
      const nameChanged = oldName !== newName;

      // Optimistic UI update in-place at index idx so position NEVER moves
      this._members[idx] = { 
        ...this._members[idx], 
        ...updatedData,
        id: newName,
        firstName: first,
        lastName: last,
        initials: ((first[0] || '') + (last[0] || '')).toUpperCase() || 'M'
      };

      // Always guarantee primary member is index 0 while other members preserve their exact relative order
      const primary = this._members.find(m => m.relationship === 'Self');
      if (primary && this._members[0] !== primary) {
        const others = this._members.filter(m => m !== primary);
        this._members = [primary, ...others];
      }

      // Persist the stable order
      const user = this.authService.currentUser();
      if (user && user.id) {
        if (this._members[idx]?.relationship === 'Self' || idx === 0) {
          localStorage.setItem('primary_profile_name', newName);
        }
        this.saveOrder(user.id, this._members);
      }

      this.membersSubject.next([...this._members]);
      const currentSelected = this._members.find(m => m.id === newName) || this._members.find(m => m.id === oldName) || this._members[0];
      if (this.selectedMember?.id === oldName || this.selectedMember?.id === newName) {
        this.selectedMemberSubject.next(currentSelected);
      }

      // Sync with backend
      if (user && user.id) {
        const member = this._members.find(m => m.id === newName) || this._members[idx];
        const isPrimary = member.relationship === 'Self';
        
        const getValInCm = (region: string) => {
          const meas = member.measurements.find(m => m.region === region);
          if (meas && meas.value) return Math.round(meas.value);
          return 0; // fallback if undefined
        };

        const payload: any = {
          name: newName,
          userId: user.id,
          gender: member.gender === 'Female' ? 'FEMALE' : 'MALE',
          primary: isPrimary,
          measurements: {
            measurementUnit: 'CM',
            bodyRegions: [
              { name: "Length", value: getValInCm('Length') },
              { name: "Waist", value: getValInCm('Waist') },
              { name: "Hips", value: getValInCm('Hips') },
              { name: "Chest", value: getValInCm('Chest') || getValInCm('Bust') },
              { name: "Bust", value: getValInCm('Bust') || getValInCm('Chest') },
              { name: "Neck", value: getValInCm('Neck') }
            ]
          }
        };

        if (nameChanged) {
          payload.oldName = oldName;

          // If this is the primary account profile ('Self'), also update the session user's display name
          if (isPrimary) {
            const updatedUser = { ...user, firstName: first, lastName: last };
            localStorage.setItem('primary_profile_name', newName);
            this.authService.currentUser.set(updatedUser);
            localStorage.setItem('current_user', JSON.stringify(updatedUser));
          }
        }

        console.log('Sending PUT profile update with payload:', payload);

        // Clean, direct in-place PUT update to backend
        this.http.put<any>(`${this.config.apiBaseUrl}/shopperprofile/profile`, payload).subscribe({
          next: (res) => {
            console.log('Profile successfully updated via PUT in backend (server response):', res);
          },
          error: (err) => {
            // If backend returns 404 (e.g. was a fallback session profile not yet in DB), create it via POST
            if (err?.status === 404) {
              this.http.post(`${this.config.apiBaseUrl}/shopperprofile/profile`, payload).subscribe({
                next: () => console.log('Profile successfully created in backend after 404 fallback'),
                error: (createErr) => console.error('Failed to create fallback profile in backend', createErr)
              });
            } else {
              console.error('Failed to update profile in backend', err);
            }
          }
        });
      }
    }
  }

  deleteMember(id: string) {
    const user = this.authService.currentUser();
    if (!user || !user.id) return;

    // Primary account profile ('Self') cannot be deleted
    const target = this._members.find(m => m.id === id);
    if (target && target.relationship === 'Self') {
      console.warn('Cannot delete primary profile');
      return;
    }

    // Optimistic UI update
    const previousMembers = [...this._members];
    this._members = this._members.filter(m => m.id !== id);
    this.saveOrder(user.id, this._members);
    this.membersSubject.next([...this._members]);
    if (this.selectedMember?.id === id) {
      this.selectMember(this._members[0]?.id || '');
    }

    // Since backend uses /{userid}/{name} but misses @PathVariable on name, we must also pass it as a query param
    this.http.delete(`${this.config.apiBaseUrl}/shopperprofile/profile/${user.id}/${id}?name=${id}`).subscribe({
      next: () => console.log('Profile deleted from backend'),
      error: (err) => {
        console.error('Failed to delete profile', err);
        // Rollback
        this._members = previousMembers;
        this.saveOrder(user.id, this._members);
        this.membersSubject.next([...this._members]);
      }
    });
  }
}
