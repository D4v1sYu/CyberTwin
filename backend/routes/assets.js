import express from 'express'
import { listAssets, getAsset, createAsset, updateAsset, deleteAsset } from '../controllers/assetController.js'

export const assetRouter = express.Router()

assetRouter.get('/', listAssets)
assetRouter.get('/:id', getAsset)
assetRouter.post('/', createAsset)
assetRouter.put('/:id', updateAsset)
assetRouter.delete('/:id', deleteAsset)
