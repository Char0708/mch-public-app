import { defineStore } from 'pinia'
import { SessionAccessError } from '../api/errors'
import type { IdentitySessionResult, ProfileStatus } from '../api/types'

interface SessionState {
  personId: string
  userDisplayId: string
  sessionToken: string
  principalType: string
  profileStatus: ProfileStatus | ''
  subjectId: string
  displayName: string
  ageYears: number | null
  notice: string
}

function emptyState(): SessionState {
  return {
    personId: '',
    userDisplayId: '',
    sessionToken: '',
    principalType: '',
    profileStatus: '',
    subjectId: '',
    displayName: '',
    ageYears: null,
    notice: '',
  }
}

export const useSessionStore = defineStore('public-person-session', {
  state: emptyState,
  getters: {
    hasSession: (state) => Boolean(state.sessionToken),
    needsProfile: (state) => state.profileStatus === 'REQUIRED',
  },
  actions: {
    acceptIdentitySession(result: IdentitySessionResult) {
      if (
        !result.synthetic
        || result.principalType !== 'NATURAL_PERSON'
        || !/^U[0-9A-F]{6}$/.test(result.userDisplayId)
        || typeof result.displayName !== 'string'
        || !result.displayName.trim()
        || !Number.isInteger(result.ageYears)
        || result.ageYears < 0
      ) {
        this.clear()
        throw new SessionAccessError()
      }
      this.personId = result.personId
      this.userDisplayId = result.userDisplayId
      this.sessionToken = result.sessionToken
      this.principalType = result.principalType
      this.profileStatus = result.profileStatus
      this.subjectId = result.subjectId ?? ''
      this.displayName = result.displayName
      this.ageYears = result.ageYears
      this.notice = ''
    },
    completeProfile(subjectId: string) {
      this.profileStatus = 'COMPLETE'
      this.subjectId = subjectId
    },
    rememberSubject(subjectId: string) {
      this.subjectId = subjectId
    },
    expire() {
      Object.assign(this, emptyState())
      this.notice = '身份连接已失效，请重新进入。'
    },
    consumeNotice() {
      const message = this.notice
      this.notice = ''
      return message
    },
    clear() {
      Object.assign(this, emptyState())
    },
  },
})
