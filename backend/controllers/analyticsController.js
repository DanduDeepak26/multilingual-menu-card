import Analytics from '../models/Analytics.js';
import MenuItem from '../models/MenuItem.js';

export const trackView = async (req, res) => {
  try {
    const { restaurantId, lang, menuItemId } = req.body;
    const updateQuery = { $inc: { menuViews: 1 } };
    
    if (lang) {
      updateQuery.$inc[`languageSelected.\${lang}`] = 1;
    }

    const analytics = await Analytics.findOneAndUpdate(
      { restaurantId },
      updateQuery,
      { new: true, upsert: true }
    );

    if (menuItemId) {
      const itemIndex = analytics.viewedItems.findIndex(item => item.menuItemId.toString() === menuItemId);
      if (itemIndex > -1) {
        analytics.viewedItems[itemIndex].views += 1;
      } else {
        analytics.viewedItems.push({ menuItemId, views: 1 });
      }
      await analytics.save();
    }

    res.sendStatus(200);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAnalytics = async (req, res) => {
  try {
    const analytics = await Analytics.findOne({ restaurantId: req.params.restaurantId }).populate('viewedItems.menuItemId');
    const totalItems = await MenuItem.countDocuments({ restaurantId: req.params.restaurantId });
    
    let mostViewedItem = 'N/A';
    if (analytics && analytics.viewedItems.length > 0) {
      const sorted = [...analytics.viewedItems].sort((a, b) => b.views - a.views);
      if (sorted[0].menuItemId) {
        mostViewedItem = sorted[0].menuItemId.name.en;
      }
    }

    res.json({
      totalViews: analytics ? analytics.menuViews : 0,
      languageSelected: analytics ? analytics.languageSelected : {},
      totalItems,
      mostViewedItem
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};