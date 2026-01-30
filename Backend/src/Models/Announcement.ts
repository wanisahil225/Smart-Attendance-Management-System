    // models/Announcement.js
import {DataTypes} from 'sequelize'
import sequelize from '../db/connection';

const Announcement = sequelize.define('Announcement', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  category: {
    type: DataTypes.STRING,
    defaultValue: 'General'
  },
  priority: {
    type: DataTypes.ENUM('low', 'medium', 'high'),
    defaultValue: 'medium'
  },
  startDate: {
    type: DataTypes.DATE,
    allowNull: false
  },
  endDate: {
    type: DataTypes.DATE,
    allowNull: false
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  adminId: {
    type:DataTypes.UUID,
     references: {
      model: 'userLogins',  // must match the tableName in UserLogin
      key: 'id'
  }
  }
}, {
  tableName: 'announcements',
  timestamps: true
});

export default Announcement;