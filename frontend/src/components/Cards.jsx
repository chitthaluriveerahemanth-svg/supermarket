import React from 'react';

export const StatCard = ({
  title,
  value,
  subtext,
  icon: Icon,
  variant = 'emerald', // emerald, amber, rose, indigo, sky
  badge,
}) => {
  return (
    <div className={`stat-card stat-${variant}`}>
      <div className="stat-card-inner">
        <div className="stat-info">
          <span className="stat-title">{title}</span>
          <h3 className="stat-value">{value}</h3>
          {subtext && <p className="stat-subtext">{subtext}</p>}
        </div>
        {Icon && (
          <div className="stat-icon-wrapper">
            <Icon size={26} />
          </div>
        )}
      </div>
      {badge && <div className="stat-badge">{badge}</div>}
    </div>
  );
};

export const Card = ({ title, subtitle, action, children, className = '', headerClass = '' }) => {
  return (
    <div className={`custom-card ${className}`}>
      {(title || action) && (
        <div className={`card-header ${headerClass}`}>
          <div>
            {title && <h3 className="card-title">{title}</h3>}
            {subtitle && <p className="card-subtitle">{subtitle}</p>}
          </div>
          {action && <div className="card-action">{action}</div>}
        </div>
      )}
      <div className="card-body">{children}</div>
    </div>
  );
};

export default Card;
