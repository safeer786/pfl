import ebookModel from '../models/ebookModel.js';
import transformUrlsToCDN from '../utils/cdnUtils.js';
import userModel from '../models/userModel.js';

export const createEbook = async (req, res) => {
  try {
    const { title, description, pdfUrl, coverImageUrl } = req.body;
    console.log('Incoming eBook data:', req.body);

    if (!title || !description || !pdfUrl) {
      return res.status(400).json({ message: 'All fields are required' });
    }
    const cdnPdfUrl = transformUrlsToCDN(pdfUrl);
    const newEbook = new ebookModel({
      title,
      description,
      pdfUrl: cdnPdfUrl,
      coverImageUrl: coverImageUrl || '',
    });
    const savedEbook = await newEbook.save();

    res.status(201).json({
      message: 'Ebook created successfully',
      ebook: savedEbook,
    });
  } catch (error) {
    console.error('Error creating ebook:', error);
    res
      .status(500)
      .json({ message: 'An error occurred while creating the ebook' });
  }
};

export const getAllEbooks = async (req, res) => {
  try {
    const ebooks = await ebookModel.find({}).sort({ createdAt: -1 });
    const transformedEbooks = ebooks.map((ebook) => ({
      ...ebook._doc,
      pdfUrl: transformUrlsToCDN(ebook.pdfUrl),
      coverImageUrl: transformUrlsToCDN(ebook.coverImageUrl),
      canDownload: ebook.isFree,
    }));

    res.status(200).json({
      message: 'Ebooks fetched successfully',
      totalEbooks: transformedEbooks.length,
      ebooks: transformedEbooks,
    });
  } catch (error) {
    console.error('Error fetching ebooks:', error);
    res.status(500).json({
      message: 'An error occurred while fetching the ebooks',
    });
  }
};

export const getAllEbooksForUser = async (req, res) => {
  try {
    const user = req.user;

    const isPaidUser = user?.subscriptionStatus === 'active';

    const ebooks = await ebookModel.find({}).sort({ createdAt: -1 });

    const transformedEbooks = ebooks.map((ebook) => ({
      ...ebook._doc,
      pdfUrl: transformUrlsToCDN(ebook.pdfUrl),
      coverImageUrl: transformUrlsToCDN(ebook.coverImageUrl),
      canDownload: ebook.isFree || isPaidUser,
    }));

    res.status(200).json({
      message: 'Ebooks fetched successfully',
      totalEbooks: transformedEbooks.length,
      ebooks: transformedEbooks,
    });
  } catch (error) {
    console.error('Error fetching ebooks for user:', error);
    res.status(500).json({
      message: 'An error occurred while fetching the ebooks for the user',
    });
  }
};

export const updateEbook = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, pdfUrl, coverImageUrl } = req.body;
    if (!title || !description || !pdfUrl) {
      return res.status(400).json({ message: 'All fields are required' });
    }
    const cdnPdfUrl = transformUrlsToCDN(pdfUrl);
    const updatedEbook = await ebookModel.findByIdAndUpdate(
      id,
      {
        title,
        description,
        pdfUrl: cdnPdfUrl,
        coverImageUrl: coverImageUrl || ' ',
      },
      { new: true }
    );
    if (!updatedEbook) {
      return res.status(404).json({ message: 'Ebook not found' });
    }
    res
      .status(200)
      .json({ message: 'Ebook updated successfully', ebook: updatedEbook });
  } catch (error) {
    console.error('Error updating ebook:', error);
    res
      .status(500)
      .json({ message: 'An error occurred while updating the ebook' });
  }
};
export const getEbookById = async (req, res) => {
  try {
    const { id } = req.params;
    const ebook = await ebookModel.findById(id);
    if (!ebook) {
      return res.status(404).json({ message: 'Ebook not found' });
    }
    const transformedEbook = {
      ...ebook._doc,
      pdfUrl: transformUrlsToCDN(ebook.pdfUrl),
      coverImageUrl: transformUrlsToCDN(ebook.coverImageUrl),
    };
    res.status(200).json(transformedEbook);
  } catch (error) {
    console.error('Error fetching ebook:', error);
    res
      .status(500)
      .json({ message: 'An error occurred while fetching the ebook' });
  }
};

export const deleteEbook = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedEbook = await ebookModel.findByIdAndDelete(id);
    if (!deletedEbook) {
      return res.status(404).json({ message: 'Ebook not found' });
    }
    res.status(200).json({ message: 'Ebook deleted successfully' });
  } catch (error) {
    console.error('Error deleting ebook:', error);
    res
      .status(500)
      .json({ message: 'An error occurred while deleting the ebook' });
  }
};
