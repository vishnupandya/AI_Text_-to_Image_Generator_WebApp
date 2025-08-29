import React from 'react'
import { assets } from '../assets/assets/assets'

const Footer = () => {
  return (
    <div className='flex justify-between items-center py-3 mt-20 gap-4'>
        <img src={assets.logo} alt="" width={150}/>
        <p className='flex-1 pl-4 border-l border-gray-400 text-sm text-gray-500 max-sm:hidden'>Copyright @Vishnu.dev | All right reserved.</p>
        
        <div className='flex items-center gap-3'>
          <img src={assets.facebook_icon} alt="" width={35}/>
          <img src={assets.twitter_icon} alt="" width={35}/>
          <img src={assets.instagram_icon} alt="" width={35}/>
        </div>
    </div>
  )
}

export default Footer
