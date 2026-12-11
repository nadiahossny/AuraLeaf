import React from 'react';
import MobileBottomSheet from './MobileBottomSheet';
import { useAdaptiveDevice } from '../hooks/useAdaptiveDevice';
import { Volume2, VolumeX, Play, Pause, X } from 'lucide-react';

// Receiving audio state and functions from parent (StudyMode)
function NoiseMenu({
  onClose,
  mode,
  playingId,
  toggleSound,
  volume,
  setVolume,
  isMuted,
  onToggleMute,
  noises,
}) {
  const { isMobile } = useAdaptiveDevice();
  const title = mode === 'mixer' ? 'Mixer' : 'Soundscapes';

  const soundControlsContent = (
    <>
      {mode === 'ambience' && (
        <div className="noise-list">
          {noises.map((noise) => (
            <div key={noise.id} className="noise-item">
              <div className="noise-info">
                <noise.icon className="noise-icon" size={22} />
                <div>
                  <h3 className="noise-name">{noise.title}</h3>
                  <p className="noise-desc">{noise.desc}</p>
                </div>
              </div>
              <button
                type="button"
                className={`btn-play-toggle ${playingId === noise.id ? 'playing' : ''}`}
                onClick={() => toggleSound(noise.id)}
                aria-label={`${playingId === noise.id ? 'Pause' : 'Play'} ${noise.title}`}
              >
                {playingId === noise.id ? (
                  <Pause size={16} />
                ) : (
                  <Play size={16} style={{ marginLeft: '2px' }} />
                )}
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="master-volume">
        <label className="volume-label">
          <span>Master Volume</span>
          <span className="volume-value">{Math.round(volume * 100)}%</span>
        </label>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={(e) => setVolume(parseFloat(e.target.value))}
          className="volume-slider"
          aria-label="Master Volume"
        />
        {mode === 'mixer' && (
          <button
            type="button"
            className="mixer-mute-toggle"
            onClick={onToggleMute}
            aria-pressed={isMuted}
          >
            {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            {isMuted ? 'Unmute audio' : 'Mute audio'}
          </button>
        )}
      </div>
    </>
  );

  if (isMobile) {
    return (
      <MobileBottomSheet
        isOpen={true}
        onClose={onClose}
        title={title}
        ariaLabel={`${title} Menu`}
        className="noise-mobile-sheet"
      >
        <div className="noise-sheet-inner">{soundControlsContent}</div>
      </MobileBottomSheet>
    );
  }

  return (
    <div className="noise-overlay" onClick={onClose}>
      <div className="noise-menu" onClick={(e) => e.stopPropagation()}>
        <div className="noise-header">
          <h2 className="noise-title">{title}</h2>
          <button
            type="button"
            className="btn-close"
            onClick={onClose}
            aria-label="Close Soundscapes"
          >
            <X size={18} />
          </button>
        </div>

        {soundControlsContent}
      </div>
    </div>
  );
}

export default NoiseMenu;
