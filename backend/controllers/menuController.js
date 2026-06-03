import MenuItem from '../models/MenuItem.js';

export const getMenuByRestaurant = async (req, res) => {
  try {
    const menuItems = await MenuItem.find({ restaurantId: req.params.restaurantId });
    res.json(menuItems);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createMenuItem = async (req, res) => {
  try {
    const { name, description, category, price, availability } = req.body;
    const parsedName = typeof name === 'string' ? JSON.parse(name) : name;
    const parsedDescription = typeof description === 'string' ? JSON.parse(description) : description;

    const imagePath = req.file ? `/uploads/\${req.file.filename}` : '';

    const menuItem = await MenuItem.create({
      restaurantId: req.user.id,
      name: parsedName,
      description: parsedDescription,
      category,
      price,
      image: imagePath,
      availability
    });

    res.status(201).json(menuItem);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateMenuItem = async (req, res) => {
  try {
    const { name, description, category, price, availability } = req.body;
    const item = await MenuItem.findById(req.params.id);

    if (!item || item.restaurantId.toString() !== req.user.id) {
      return res.status(404).json({ message: 'Item not found or unauthorized' });
    }

    if (name) item.name = typeof name === 'string' ? JSON.parse(name) : name;
    if (description) item.description = typeof description === 'string' ? JSON.parse(description) : description;
    if (category) item.category = category;
    if (price) item.price = price;
    if (availability !== undefined) item.availability = availability;
    if (req.file) item.image = `/uploads/\${req.file.filename}`;

    await item.save();
    res.json(item);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteMenuItem = async (req, res) => {
  try {
    const item = await MenuItem.findById(req.params.id);
    if (!item || item.restaurantId.toString() !== req.user.id) {
      return res.status(404).json({ message: 'Item not found or unauthorized' });
    }
    await item.deleteOne();
    res.json({ message: 'Item removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};