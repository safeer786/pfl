import Blog from '../models/blogModel.js';
import transformUrlsToCDN from '../utils/cdnUtils.js';

export const createBlog = async (req, res) => {
  try {
    const { title, content, url, coverImageUrl } = req.body;
    if (!title || !content || !url) {
      return res
        .status(400)
        .json({ message: 'Title, Content, and URL are required.' });
    }

    const cdncoverImageUrl = transformUrlsToCDN(coverImageUrl);
    const newBlog = new Blog({
      title,
      content,
      url,
      coverImageUrl: cdncoverImageUrl || '',
    });

    await newBlog.save();
    res.status(201).json({
      message: 'Blog created successfully',
      data: newBlog,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error creating blog',
      error: error.message,
    });
  }
};

export const updateBlog = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, url, coverImageUrl } = req.body;

    if (!title || !content || !url) {
      return res
        .status(400)
        .json({ message: 'Title, Content, and URL are required.' });
    }

    const cdncoverImageUrl = transformUrlsToCDN(coverImageUrl);
    const updatedBlog = await Blog.findByIdAndUpdate(
      id,
      { title, content, url, coverImageUrl: cdncoverImageUrl || '' },
      { new: true }
    );

    if (!updatedBlog) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    res.status(200).json({
      message: 'Blog updated successfully',
      data: updatedBlog,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error updating blog',
      error: error.message,
    });
  }
};

export const deleteBlog = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedBlog = await Blog.findByIdAndDelete(id);

    if (!deletedBlog) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    res.status(200).json({
      message: 'Blog deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error deleting blog',
      error: error.message,
    });
  }
};

export const getAllBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find().sort({ createdAt: -1 });
    res.status(200).json({
      message: 'Blogs retrieved successfully',
      total: blogs.length,
      data: blogs,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error retrieving blogs',
      error: error.message,
    });
  }
};

export const getBlogById = async (req, res) => {
  try {
    const { id } = req.params;

    const blog = await Blog.findById(id);

    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    res.status(200).json({
      message: 'Blog retrieved successfully',
      data: blog,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error retrieving blog',
      error: error.message,
    });
  }
};
