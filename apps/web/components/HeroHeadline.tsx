'use client';

import { useState } from 'react';
import PixelHeading from './PixelHeading';
import Icon from './Icon';
import styles from './HeroHeadline.module.css';

const lines = ['Conversations handled by', 'AI and your team'];

export default function HeroHeadline() {
  const [phase, setPhase] = useState<'intro' | 'activity' | 'reveal'>('intro');

  return (
    <>
      <div
        className={`cursor ${styles.cursor}${phase === 'reveal' ? ` ${styles.done}` : ''}`}
        aria-hidden="true"
        onAnimationEnd={(event) => {
          if (event.target === event.currentTarget && event.animationName === 'cursor-wander') {
            setPhase((current) => (current === 'intro' ? 'activity' : current));
          }
        }}
      >
        <span className="dot" />
        <svg width="17" height="17" viewBox="0 0 17 17" fill="none">
          <path d="M1 1l14 5.5-5.8 2.2L6.8 15 1 1Z" fill="var(--brand)" />
        </svg>
      </div>
      <div className={styles.stage} data-phase={phase}>
        <PixelHeading lines={lines} />
        {phase === 'activity' && (
          <div className={styles.reel} aria-hidden="true">
            <div
              className={styles.thread}
              onAnimationEnd={(event) => {
                if (event.target === event.currentTarget) setPhase('reveal');
              }}
            >
              <div className={styles.incoming}>
                <Icon name="chat" size={16} />
                Can I change my delivery address?
              </div>
              <div className={styles.reply}>
                <Icon name="sparkle" size={16} />
                I’ll bring in our order team.
              </div>
              <div className={styles.handoff}>
                <Icon name="users" size={15} />
                Teammate joined
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
