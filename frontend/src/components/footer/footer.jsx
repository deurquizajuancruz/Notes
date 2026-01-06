import githublogo from '../../assets/githublogo.png';
import linkedinLogo from '../../assets/linkedinlogo.png';
const Footer = () => {
    return (
        <footer className="w-full bg-[#fed533] text-center h-20 mt-8">
            <div className="flex justify-center items-center h-full">
                <a href="https://github.com/deurquizajuancruz" className='hover:scale-105 transition-transform duration-200 ease-in-out hover:cursor-pointer'>
                    <img src={githublogo} alt="GitHub Logo" className="w-8 h-8 mx-3" />
                </a>
                <a href="https://www.linkedin.com/in/juan-cruz-de-urquiza-49bb7a328/" className='hover:scale-105 transition-transform duration-200 ease-in-out hover:cursor-pointer'>
                    <img src={linkedinLogo} alt="LinkedIn Logo" className="w-8 h-8 mx-3" />
                </a>
            </div>
        </footer>
    );
}

export default Footer;